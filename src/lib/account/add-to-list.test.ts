import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LookupResult } from "@/lib/social/types";

const mocks = vi.hoisted(() => ({
  insert: vi.fn(),
  maybeSingle: vi.fn(),
}));

// Exercise the real validator and handler without manufacturing an authenticated browser session.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      validator: (validate: unknown) => ({
        handler: (invoke: unknown) => ({ validate, invoke }),
      }),
      handler: (invoke: unknown) => ({ invoke }),
    };
    return builder;
  },
}));
vi.mock("./mfa-middleware", () => ({ requireMfaAuth: {} }));
vi.mock("./plan-access.server", () => ({
  loadEntitlements: async () => ({ savedLists: true, plan: "brand_command", batchSize: 100, enrichment: false, browserAgent: false }),
  loadGifts: async () => [],
  loadSubscription: async () => null,
  browserReserver: () => undefined,
  enrichmentReserver: () => undefined,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert: mocks.insert }) },
}));

import { addToList } from "./account.functions";
import { MAX_BATCH_SIZE } from "./entitlements";

const fn = addToList as unknown as {
  validate: (input: unknown) => { listId: string; results: LookupResult[] };
  invoke: (args: {
    data: { listId: string; results: LookupResult[] };
    context: { userId: string; supabase: { from: () => { select: () => { eq: () => { maybeSingle: typeof mocks.maybeSingle } } } } };
  }) => Promise<{ ok: boolean }>;
};

const LIST_ID = "11111111-1111-4111-8111-111111111111";

const context = {
  userId: "user-id",
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.maybeSingle }) }) }) },
};

function result(domain: string): LookupResult {
  return {
    input: domain,
    domain,
    finalUrl: `https://${domain}`,
    brandName: domain,
    checkedAt: "2026-12-02T21:21:00Z",
    platforms: [],
    notFound: [],
  };
}

const results = (count: number) => Array.from({ length: count }, (_, i) => result(`site-${i}.com`));

describe("saving batch results to a saved list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.maybeSingle.mockResolvedValue({ data: { id: LIST_ID }, error: null });
    mocks.insert.mockResolvedValue({ error: null });
  });

  it("stores every row of a full Brand Command batch run", async () => {
    await fn.invoke({ data: fn.validate({ listId: LIST_ID, results: results(MAX_BATCH_SIZE) }), context });
    const call = mocks.insert.mock.calls[0];
    expect(call).toBeDefined();
    const rows = call?.[0] as { domain: string; list_id: string; user_id: string }[];
    expect(rows).toHaveLength(MAX_BATCH_SIZE);
    expect(rows[0]).toEqual(expect.objectContaining({ domain: "site-0.com", list_id: LIST_ID, user_id: "user-id" }));
    expect(rows[MAX_BATCH_SIZE - 1]).toEqual(expect.objectContaining({ domain: `site-${MAX_BATCH_SIZE - 1}.com` }));
  });

  it("rejects a save larger than one batch run instead of dropping rows", async () => {
    expect(() => fn.validate({ listId: LIST_ID, results: results(MAX_BATCH_SIZE + 1) })).toThrow();
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
