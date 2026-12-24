# PLAN: Production diagnostics & robustness for FACEIT OAuth callback on cipher.onl

## Goal
Make the FACEIT login flow easy to verify on the live Vercel deployment (`https://cipher.onl`) and robust there: show readable plain-white diagnostic pages instead of silently redirecting on failures, harden origin/header detection and network timeouts, and add a no-secret `/api/auth/faceit/status` endpoint to confirm the computed redirect URI on production.

## Files
- main/lib/faceit-auth.ts  (edit: origin parsing, timeout + team cap in `checkEseaLeague`)
- main/app/api/auth/faceit/callback/route.ts  (edit: plain white diagnostic pages, status checks, `Cache-Control: no-store`)
- main/app/api/auth/faceit/me/route.ts  (edit: `Cache-Control: no-store` on responses)
- main/app/api/auth/faceit/status/route.ts  (create: JSON diagnostics, no secrets)
- Brain.md  (edit: append one line under `## Recent changes`)
- STATE.md  (edit: append one line under `## Done log`)

## Steps
1. In `main/lib/faceit-auth.ts`, update `getRequestOrigin(req)`:
   - Read `x-forwarded-proto` and `x-forwarded-host`; if present, take the **first** comma-separated token of each, `.trim()` it, lowercase the host, and require both non-empty. Fall back to `host` header with proto defaulting to `"https"` only when `x-forwarded-proto` is present or `new URL(req.url).origin`. Simplest correct rule: if `x-forwarded-host` (first token) exists, use `${protoFirst || "https"}://${hostFirst}`; else return `new URL(req.url).origin`. Trim/normalize `${proto}://${host}` with `new URL(...)` `.origin` so no trailing slash/duplicates.
2. In `main/lib/faceit-auth.ts`, harden `checkEseaLeague`:
   - Define `const MAX_TEAMS = 25; const TEAM_TIMEOUT_MS = 5000;`
   - Add `AbortSignal.timeout(TEAM_TIMEOUT_MS)` as `signal` to both the `/players/{id}/teams` fetch and the `TeamLeagueProxy` fetch.
   - Slice teams to `teams.slice(0, MAX_TEAMS)` and report `teamsChecked` accordingly.
   - Keep function signature and `EseaResult` shape unchanged.
3. In `main/app/api/auth/faceit/callback/route.ts`:
   - Add a local helper `function htmlPage(title: string, lines: string[])` that returns a plain white HTML response: `<!DOCTYPE html>` + `<meta charset="utf-8">` + `<title>${escapeHtml(title)}</title>` + `<body style="background-color:#ffffff;color:#000000">` + `<h1>${escapeHtml(title)}</h1>` + one `<p>${line}</p>` per line (caller passes already-escaped/safe HTML) + `<p><a href="${origin}/home">Back to home</a></p>`, headers `Content-Type: text/html; charset=utf-8` and `Cache-Control: no-store`.
   - Missing `code` or present `error`: return `htmlPage("FACEIT Login Failed", ["No authorization code was returned.", "FACEIT error: <strong>" + escapeHtml(error || "none") + "</strong>", "Redirect URI used: <strong>" + escapeHtml(redirectUri) + "</strong>"])` (same plain white screen, no redirect). Build `redirectUri = getRedirectUri(req)` once at top and reuse.
   - Token exchange: after `const tokenRes = await fetch(...)`, read `const tokenText = await tokenRes.text()` then try `JSON.parse` (fallback `{}`) so non-JSON responses don't crash. If `!tokenData.access_token`, return `htmlPage("FACEIT Login Failed", ["Token exchange did not return an access token.", "Token endpoint HTTP status: <strong>" + tokenRes.status + "</strong>", "FACEIT error: <strong>" + escapeHtml(tokenData.error || "none") + "</strong> " + escapeHtml(tokenData.error_description || ""), "Redirect URI used: <strong>" + escapeHtml(redirectUri) + "</strong>"])`.
   - Profile fetch: if `!profileRes.ok`, return `htmlPage("FACEIT Login Failed", ["Could not fetch FACEIT profile.", "Profile endpoint HTTP status: <strong>" + profileRes.status + "</strong>"])`.
   - Success page content (keep plain white, no CSS files): `FACEIT name`, `FACEIT player id`, `Plays in ESEA League` Yes/No, ESEA note + team if any, `ESEA season checked: ${ESEA_CURRENT_SEASON}`, `Teams checked: ${esea.teamsChecked}`, `Redirect URI used: ${escapeHtml(redirectUri)}`, `Detected origin: ${escapeHtml(origin)}`, and the `Back to home` link. Keep the existing `Set-Cookie` header unchanged (HttpOnly, SameSite=Lax, Max-Age, Secure only on https).
   - Catch block: use `htmlPage("FACEIT Login Error", [escapeHtml(err.message or String(err)), "Origin: " + escapeHtml(origin), "Redirect URI used: " + escapeHtml(redirectUri)])`.
4. In `main/app/api/auth/faceit/me/route.ts`: add `"Cache-Control": "no-store"` to the headers of all four responses (three 401 responses and the 200 JSON response).
5. Create `main/app/api/auth/faceit/status/route.ts`: `GET(req: Request)` returning `new Response(JSON.stringify({...}, null, 2), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } })` with fields: `origin: getRequestOrigin(req)`, `redirectUri: getRedirectUri(req)`, `envRedirectUri: Boolean(process.env.FACEIT_REDIRECT_URI)`, `headers: { host: req.headers.get("host"), xForwardedHost: req.headers.get("x-forwarded-host"), xForwardedProto: req.headers.get("x-forwarded-proto"), forwarded: req.headers.get("forwarded") }`, `vercel: process.env.VERCEL === "1"`, `eseaSeason: ESEA_CURRENT_SEASON`, `requestUrl: req.url`. Import helpers from `../../../../../lib/faceit-auth`. Must not include client secret, API key, or tokens.
6. In `Brain.md`, append under `## Recent changes`: `- FACEIT login: production diagnostics (status endpoint, white error pages, origin/timeout hardening).` and in `STATE.md` under `## Done log`: `- FACEIT login production diagnostics for cipher.onl testing.`. Leave the `Current task:` line in STATE.md untouched.

## Constraints
- Do not touch `main/components/CreateTeamProfile.tsx`, `main/config/api-keys.ts`, FACEIT client id/secret, or existing routes/paths.
- Never include `client_secret`, the FACEIT API key, or access tokens in any HTML/JSON response (status endpoint is public).
- Post-login/error pages: no stylesheets or external CSS, only inline `style="background-color:#ffffff;color:#000000"` on `<body>`, plain HTML. Escape all dynamic values with `escapeHtml`.
- No new npm dependencies. Keep TypeScript types clean (build ignores TS errors but keep it valid).
- Keep existing cookie name `faceit_session` and behavior.

## Acceptance check
`cd main && npm run build`
