# PLAN: Fix FACEIT login (wrong authorize endpoint + token exchange/PKCE + clickable link)

## Goal
Make "Log in with FACEIT" actually redirect to FACEIT's OAuth page and complete the code exchange. Root causes: the authorize URL `https://accounts.faceit.com/oauth/authorize` is not FACEIT's OAuth endpoint (FACEIT's OpenID config uses `https://accounts.faceit.com/accounts`, and its token endpoint only accepts HTTP Basic client auth + PKCE S256), and the login image had no native link fallback.

## Files
- main/lib/faceit-auth.ts  (edit: export shared FACEIT OAuth constants + PKCE/state helpers)
- main/app/api/auth/faceit/route.ts  (edit: redirect to `https://accounts.faceit.com/accounts` with PKCE+state, set short-lived HttpOnly cookies)
- main/app/api/auth/faceit/callback/route.ts  (edit: verify state, send `code_verifier`, token exchange with Basic auth header, clear temp cookies, userinfo fallback for profile)
- main/public/src/faceit-auth.js  (edit: bind click on the new link element)
- main/public/home.html, main/public/search.html, main/public/top20.html  (edit: wrap the `#faceitLogin` image in an `<a id="faceitLoginLink" href="/api/auth/faceit">`)
- Brain.md  (edit: append one line under `## Recent changes`)
- STATE.md  (edit: append one line under `## Done log`)

## Steps
1. In `main/lib/faceit-auth.ts`, add and export:
   - `export const FACEIT_CLIENT_ID = "fc47747f-a252-4e38-b3be-028626a8a06e";`
   - `export const FACEIT_CLIENT_SECRET = "wIVJZ74QTGEPSvdvPkVWr0P0r4vj8t2zZdUzaUZg";` (move the literal here from the callback route, do not change its value)
   - `export const FACEIT_AUTHORIZE_URL = "https://accounts.faceit.com/accounts";`
   - `export const FACEIT_TOKEN_URL = "https://api.faceit.com/auth/v1/oauth/token";`
   - `export const FACEIT_USERINFO_URL = "https://api.faceit.com/auth/v1/resources/userinfo";`
   - `export function base64UrlEncode(data: ArrayBuffer | Uint8Array): string` -> `Buffer.from(data as any).toString("base64url")`.
   - `export async function createPkcePair(): Promise<{ verifier: string; challenge: string }>`: `verifier = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)))`; `challenge = base64UrlEncode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)))`.
   - `export function createOAuthState(): string` -> `base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)))`.
   - `export function readCookie(cookieHeader: string, name: string): string | null` using `new RegExp("(?:^|;\\s*)" + name + "=([^;]+)")` and `decodeURIComponent(m[1])`.
2. Rewrite `main/app/api/auth/faceit/route.ts` `GET` as async:
   - Import `getRedirectUri, getRequestOrigin, createPkcePair, createOAuthState, FACEIT_CLIENT_ID, FACEIT_AUTHORIZE_URL` from `../../../../lib/faceit-auth`.
   - Build `params = new URLSearchParams({ response_type: "code", client_id: FACEIT_CLIENT_ID, redirect_uri: getRedirectUri(req), scope: "openid profile", state, code_challenge: challenge, code_challenge_method: "S256" })`. Do NOT include `redirect_popup`.
   - `secure = getRequestOrigin(req).startsWith("https://") ? "; Secure" : ""`.
   - Return `new Response(null, { status: 302, headers })` where `headers` has `Location: `${FACEIT_AUTHORIZE_URL}?${params.toString()}``, `Cache-Control: no-store`, and two `Set-Cookie` entries appended: `faceit_oauth_state=${state}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}` and `faceit_pkce_verifier=${verifier}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}`.
3. In `main/app/api/auth/faceit/callback/route.ts`:
   - Import the new constants/helpers from `../../../../../lib/faceit-auth` (drop the inline `client_id`/`client_secret` literals).
   - Read `cookieHeader = req.headers.get("cookie") || ""`, `stateParam = url.searchParams.get("state")`, `stateCookie = readCookie(cookieHeader, "faceit_oauth_state")`, `codeVerifier = readCookie(cookieHeader, "faceit_pkce_verifier")`.
   - Update `htmlPage(title, lines, cookies: string[] = [])` to build a `Headers` object (`Content-Type: text/html; charset=utf-8`, `Cache-Control: no-store`) and `headers.append("Set-Cookie", c)` for each cookie.
   - Define `clearOAuthCookies(origin: string): string[]` returning the two `faceit_oauth_state`/`faceit_pkce_verifier` cookies with `Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=0` plus `; Secure` when `origin` starts with `https://`.
   - After the existing `error || !code` check (pass `clearOAuthCookies(origin)` to that `htmlPage` too), verify state: if `!stateCookie || !stateParam || stateCookie !== stateParam`, return `htmlPage("FACEIT Login Failed", ["Login session expired or the OAuth state did not match.", `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`], clearOAuthCookies(origin))`.
   - Token exchange: `fetch(FACEIT_TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Basic ${Buffer.from(`${FACEIT_CLIENT_ID}:${FACEIT_CLIENT_SECRET}`).toString("base64")}` }, body })` where `body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: FACEIT_CLIENT_ID })` plus `body.set("code_verifier", codeVerifier)` when `codeVerifier` is present. Remove `client_secret` from the body.
   - Pass `clearOAuthCookies(origin)` to every failure `htmlPage` from here on (token, profile, catch).
   - Profile: keep the existing `/players/me` fetch; if `!profileRes.ok` OR the resulting `profile` has no `player_id`, fetch `FACEIT_USERINFO_URL` with the same `Authorization: Bearer ${tokenData.access_token}` header; if that fails return a failure `htmlPage`; otherwise build `profile = { ...info, player_id: info.player_id || info.guid || info.sub || null, nickname: info.nickname || info.name || info.preferred_username || null }`. Keep the rest of the success page and `checkEseaLeague(profile)` unchanged.
   - Success response: pass `[sessionCookie, ...clearOAuthCookies(origin)]` to the success page response instead of the single `Set-Cookie` object (keep the same `faceit_session` cookie value, attributes, and Max-Age).
4. Replace `main/public/src/faceit-auth.js` with:
   - `startFaceitLogin(e)`: `e.preventDefault(); const href = e.currentTarget && e.currentTarget.getAttribute && e.currentTarget.getAttribute("href"); window.location.href = href || "/api/auth/faceit";`
   - `bindFaceitLogin(el)`: same one-time guard using `el.dataset.faceitAuthBound === "true"`, add the click listener.
   - `attachFaceitLogin()`: if `document.getElementById("faceitLoginLink")` exists bind only that and return; otherwise bind `#faceitLogin` and `#faceit-sso`.
   - Keep the immediate call + `DOMContentLoaded` listener.
5. In `main/public/home.html`, `main/public/search.html`, and `main/public/top20.html`, replace the login image line `<image class="faceit-sso" id="faceitLogin" src="images/LOGINWITHFACEIT.png" ></image>` with `<a id="faceitLoginLink" href="/api/auth/faceit" style="display:inline-block"><image class="faceit-sso" id="faceitLogin" src="images/LOGINWITHFACEIT.png" ></image></a>` (keep the `id="faceitLogin"` on the image; keep the surrounding overlay markup unchanged).
6. In `Brain.md`, append under `## Recent changes`: `- FACEIT login: fixed authorize URL (accounts.faceit.com/accounts), PKCE S256 + state cookies, Basic-auth token exchange, link fallback on login button.` and in `STATE.md` under `## Done log`: `- FACEIT login OAuth fix: correct authorize endpoint, PKCE/state, Basic token exchange, anchor login link.` Leave the `Current task:` line in STATE.md untouched.

## Constraints
- Do not touch the values of `FACEIT_CLIENT_ID` / `FACEIT_CLIENT_SECRET`, `main/config/api-keys.ts`, `main/components/CreateTeamProfile.tsx`, `next.config.js`, or `main/public/src/RAMENISSTUPID.js` / `RAMENISEVENMORESTUPID.js`.
- Never include the client secret, tokens, or API keys in any HTML/JSON response (error pages show only status codes, error codes, and the redirect URI).
- Keep post-login pages plain white HTML with escaped values; no external stylesheets; no new npm dependencies.
- Keep TypeScript valid (avoid `any`-only math pitfalls: `Buffer.from(data as any)` is fine).
- Remember: Next.js route handlers on Windows still need `cd main` before `npm run build`.

## Acceptance check
`cd main && npm run build`
