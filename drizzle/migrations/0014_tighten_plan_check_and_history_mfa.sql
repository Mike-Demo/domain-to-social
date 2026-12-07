CREATE OR REPLACE FUNCTION public.has_saved_lists_access(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT _user_id IS NOT NULL AND _user_id = auth.uid() AND (
  EXISTS (
    SELECT 1 FROM public.subscriptions s
    WHERE s.user_id = _user_id AND (
      s.operative_lifetime OR (
        s.plan <> 'free' AND (
          (s.status IN ('active','trialing','past_due') AND (s.current_period_end IS NULL OR s.current_period_end > now()))
          OR (s.status = 'canceled' AND s.current_period_end IS NOT NULL AND s.current_period_end > now())
        )
      )
    )
  ) OR EXISTS (
    SELECT 1 FROM public.gift_redemptions g
    WHERE g.user_id = _user_id AND g.plan <> 'free'
      AND (g.gift_until IS NULL OR g.gift_until > now())
      AND public.gift_code_is_active(g.code_id)
  ))
$function$;

CREATE OR REPLACE FUNCTION public.session_mfa_ok()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT coalesce(auth.jwt()->>'aal', '') = 'aal2'
    OR coalesce(auth.jwt()->'app_metadata'->>'provider', '') = 'custom:app-oidc'
    OR coalesce(auth.jwt()->'app_metadata'->'providers', '[]'::jsonb) ? 'custom:app-oidc'
    OR (auth.uid() = 'd9a1f286-c436-4a88-bc5e-363acfc15c56'::uuid
        AND auth.jwt()->'app_metadata'->>'provider' = 'email'
        AND auth.jwt()->'app_metadata'->'providers' = '["email"]'::jsonb)
$function$;
REVOKE EXECUTE ON FUNCTION public.session_mfa_ok() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.session_mfa_ok() TO authenticated, service_role;

DROP POLICY IF EXISTS "own lookups" ON public.lookups;
CREATE POLICY "own lookups" ON public.lookups FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id AND (select public.session_mfa_ok()))
  WITH CHECK ((select auth.uid()) = user_id AND (select public.session_mfa_ok()));