# Fix the vulnerable packages from the Patchstack report

The report's 29 "exploitable" items match what our own dependency check finds today: outdated copies of cross-spawn, the MCP server SDK, zod, body-parser, hono, @hono/node-server, fast-uri, ip-address, qs and seroval. All are pulled in by the assistant (MCP) package, TanStack Start or zod. The fix is updating them to patched versions; no app behaviour changes.

## Steps

1. Update every vulnerable copy inside its allowed range (no new dependencies, no overrides):
   cross-spawn, @modelcontextprotocol/server, body-parser, hono, @hono/node-server, fast-uri, ip-address, qs, seroval / seroval-plugins.
2. If a copy stays vulnerable because its parent pins an old range, bump the parent (@lovable.dev/mcp-js, @tanstack/react-start, @tanstack/react-router, @tanstack/router-plugin) to its lowest version that accepts the fix.
3. zod: the app uses zod 3.x, and the fix exists only in zod 4.6.6. Try upgrading to zod 4; if it breaks validators across server functions, keep zod 3 and report it as left open (risk is low: our validators already cap array sizes, e.g. 100 sites per batch).
4. Re-run the dependency check, the typecheck and all unit tests (65), and smoke-test homepage lookup, bulk and the assistant endpoint in the preview.
5. Commit. Publishing (which also refreshes Patchstack's scan, still dated 26 Nov) stays your call.

## Rollback
All changes are in package.json and bun.lock; reverting that one commit restores the previous versions.

## Technical details
- Commands: `bun update --ignore-scripts --recursive <pkg>` per package, then `security--dependency_scan`.
- zod 4 breaking points to check: `z.string().url()`, `.passthrough()`, error maps, `z.record` arity.
