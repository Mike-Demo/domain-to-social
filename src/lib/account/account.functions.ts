import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireMfaAuth } from "./mfa-middleware";
import type { Json } from "@/integrations/supabase/types";
import { ASSISTANT_LOOKUPS_PER_DAY, BROWSER_RUNS_PER_DAY, ENRICHED_LOOKUPS_PER_MONTH, MAX_BATCH_SIZE, planRank } from "./entitlements";
import { entitlementsFromSub, subscriptionActive } from "./billing";
import type { LookupResult } from "@/lib/social/types";
import { reserveBatchLookupQuota, reserveLookupQuota } from "./lookup-quota.server";
import {
  browserReserver,
  enrichmentReserver,
  loadEntitlements,
  loadGifts,
  loadSubscription,
  type PlanCtx as Ctx,
} from "./plan-access.server";

async function requireLists(ctx: Ctx): Promise<void> {
  if (!(await loadEntitlements(ctx)).savedLists) throw new Error("Saved lists need the Operative plan.");
}

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([requireMfaAuth])
  .handler(async ({ context }) => {
    const [sub, gifts] = await Promise.all([loadSubscription(context), loadGifts(context)]);
    const ent = entitlementsFromSub(sub, new Date(), gifts);
    const now = new Date();
    const activeGift = gifts
      .filter((g) => !g.gift_until || new Date(g.gift_until) > now)
      .sort((a, b) => planRank(b.plan) - planRank(a.plan))[0] ?? null;
    // Saved lists are a paid feature: don't even query them without the entitlement.
    const [{ data: history }, { data: lists }] = await Promise.all([
      context.supabase.from("lookups").select("id,domain,checked_at").order("checked_at", { ascending: false }).limit(50),
      ent.savedLists
        ? context.supabase.from("lists").select("id,name,created_at,list_items(count)").order("created_at", { ascending: false })
        : Promise.resolve({ data: null }),
    ]);
    const day = new Date(Date.now() - 86_400_000).toISOString();
    const month = new Date(Date.now() - 30 * 86_400_000).toISOString();
    const base = () => context.supabase.from("browser_runs").select("id", { count: "exact", head: true }).eq("user_id", context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [rendersUsed, browserUsed, mcpUsed, appsumo] = await Promise.all([
      base().like("domain", "enrich:%").gte("run_at", month).then((r) => r.count ?? 0),
      base().not("domain", "like", "enrich:%").not("domain", "like", "mcp:%").not("domain", "like", "gift:%").gte("run_at", day).then((r) => r.count ?? 0),
      base().like("domain", "mcp:%").gte("run_at", day).then((r) => r.count ?? 0),
      // License record: the caller's own AppSumo redemptions (code notes aren't readable by accounts).
      supabaseAdmin
        .from("gift_redemptions")
        .select("plan,redeemed_at,gift_codes!inner(note,disabled_at)")
        .eq("user_id", context.userId)
        .eq("gift_codes.note", "appsumo")
        .is("gift_codes.disabled_at", null)
        .order("redeemed_at", { ascending: true }),
    ]);
    const appsumoRows = appsumo.data ?? [];
    return {
      entitlements: ent,
      limits: {
        batchSize: ent.batchSize,
        assistantPerDay: ASSISTANT_LOOKUPS_PER_DAY[ent.plan],
        assistantUsed: mcpUsed,
        rendersPer30d: ENRICHED_LOOKUPS_PER_MONTH[ent.plan],
        rendersUsed,
        browserPerDay: ent.browserAgent ? BROWSER_RUNS_PER_DAY : 0,
        browserUsed,
      },
      appsumo: appsumoRows.length
        ? {
            codes: appsumoRows.length,
            plan: appsumoRows[appsumoRows.length - 1]?.plan ?? "operative",
            firstRedeemed: appsumoRows[0]?.redeemed_at ?? null,
          }
        : null,
      gift: activeGift,
      subscription: sub
        ? {
            status: sub.status,
            currentPeriodEnd: sub.current_period_end,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
            monthlyPlan: subscriptionActive(sub) && sub.status !== "canceled" && sub.stripe_subscription_id ? sub.plan : null,
            operativeOwned: sub.operative_lifetime,
          }
        : null,
      history: history ?? [],
      lists: (lists ?? []).map((l) => ({
        id: l.id,
        name: l.name,
        created_at: l.created_at,
        count: (l.list_items as unknown as { count: number }[])[0]?.count ?? 0,
      })),
    };
  });

export const saveLookup = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: { result: LookupResult }) => d)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("lookups").insert({
      user_id: context.userId,
      domain: data.result.domain,
      result: data.result as unknown as NonNullable<Json>,
    });
    if (error) throw new Error("Could not save to history.");
    return { ok: true };
  });

export const createList = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: unknown) => z.object({ name: z.string().trim().min(1).max(80) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireLists(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("lists")
      .insert({ user_id: context.userId, name: data.name })
      .select("id")
      .single();
    if (error) throw new Error("Could not create list.");
    return row;
  });

export const deleteList = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("lists").delete().eq("id", data.id);
    return { ok: true };
  });

export const addToList = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: { listId: string; results: LookupResult[] }) => {
    // One save holds at most one batch run's worth of rows; nothing is silently dropped.
    const parsed = z.object({ listId: z.string().uuid(), results: z.array(z.unknown()).max(MAX_BATCH_SIZE) }).parse(d);
    return { listId: parsed.listId, results: parsed.results as LookupResult[] };
  })
  .handler(async ({ data, context }) => {
    await requireLists(context);
    const { data: owned } = await context.supabase.from("lists").select("id").eq("id", data.listId).maybeSingle();
    if (!owned) throw new Error("List not found.");
    const rows = data.results.map((r) => ({
      list_id: data.listId,
      user_id: context.userId,
      domain: r.domain,
      result: r as unknown as NonNullable<Json>,
    }));
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("list_items").insert(rows);
    if (error) throw new Error("Could not add to list.");
    return { ok: true };
  });

export const getList = createServerFn({ method: "GET" })
  .middleware([requireMfaAuth])
  .validator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireLists(context);
    const { data: list } = await context.supabase.from("lists").select("id,name").eq("id", data.id).maybeSingle();
    if (!list) throw new Error("List not found.");
    const { data: items } = await context.supabase
      .from("list_items")
      .select("id,domain,result,added_at")
      .eq("list_id", data.id)
      .order("added_at", { ascending: false });
    return {
      list,
      items: (items ?? []).map((i) => ({ ...i, result: i.result as unknown as LookupResult })),
    };
  });

/** Signed-in single lookup: Deep Recon plans get Firecrawl enrichment, others get the standard lookup. */
export const memberLookup = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: unknown) => z.object({ url: z.string().trim().min(3).max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    await reserveLookupQuota(context.userId, [data.url]);
    const ent = await loadEntitlements(context);
    const { lookupDomain } = await import("@/lib/social/lookup.server");
    return lookupDomain(data.url, { enrich: ent.enrichment, browserAgent: ent.browserAgent, reserveBrowserRun: browserReserver(context), reserveEnrichment: enrichmentReserver(context, ent.plan) });
  });

export const runBatch = createServerFn({ method: "POST" })
  .middleware([requireMfaAuth])
  .validator((d: unknown) => z.object({ urls: z.array(z.string().trim().max(500)).min(1).max(MAX_BATCH_SIZE) }).parse(d))
  .handler(async ({ data, context }) => {
    const ent = await loadEntitlements(context);
    if (ent.batchSize === 0) throw new Error("Bulk searching needs the Operative plan.");
    if (data.urls.length > ent.batchSize) throw new Error(`Your plan allows ${ent.batchSize} domains per run.`);
    await reserveBatchLookupQuota(context.userId, data.urls);
    const { lookupDomain } = await import("@/lib/social/lookup.server");
    // Run in small groups so a 100-site batch never opens hundreds of outbound requests at once.
    const settled: PromiseSettledResult<LookupResult>[] = [];
    for (let i = 0; i < data.urls.length; i += 10) {
      settled.push(...(await Promise.allSettled(data.urls.slice(i, i + 10).map((u) => lookupDomain(u, { enrich: ent.enrichment, browserAgent: ent.browserAgent, reserveBrowserRun: browserReserver(context), reserveEnrichment: enrichmentReserver(context, ent.plan) })))));
    }
    const out = settled.map((s, i) =>
      s.status === "fulfilled"
        ? { input: data.urls[i] ?? "", ok: true as const, result: s.value }
        : { input: data.urls[i] ?? "", ok: false as const, error: s.reason instanceof Error ? s.reason.message : "Lookup failed" },
    );
    const ok = out.flatMap((o) => (o.ok ? [o.result] : []));
    if (ok.length) {
      await context.supabase.from("lookups").insert(
        ok.map((r) => ({ user_id: context.userId, domain: r.domain, result: r as unknown as NonNullable<Json> })),
      );
    }
    return out;
  });
