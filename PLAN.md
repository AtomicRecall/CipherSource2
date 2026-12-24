# PLAN: Hide old SSO card login UI when logged in and add Log out button

## Goal
When a user is logged in via FACEIT, hide all the old login headings, descriptions, dividers, checkboxes, and buttons inside `.sso-card` (keeping only `.sso-close` and `#sso-profile`), and render a Log out button that clears the `faceit_session` cookie and restores `.sso-card` back to its exact original logged-out state.

## Files
- `main/app/api/auth/faceit/logout/route.ts`  (create: POST/GET handler to clear `faceit_session` cookie)
- `main/public/src/faceit-auth.js`  (edit: hide all old `.sso-card` login elements in `renderLoggedIn`, add Log out button, and add `logoutFaceit` + `renderLoggedOut` to restore everything)
- `main/public/src/front-end-styling.css`  (edit: add styling for `.sso-logout-btn`)

## Steps
1. Create `main/app/api/auth/faceit/logout/route.ts`:
   - Import `getRequestOrigin` from `../../../../../lib/faceit-auth`.
   - Implement a `clearSessionResponse(req: Request)` helper used by both `export async function POST(req: Request)` and `export async function GET(req: Request)`.
   - Determine `const isSecure = getRequestOrigin(req).startsWith("https://");`.
   - Set `Set-Cookie: faceit_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isSecure ? "; Secure" : ""}` and `Cache-Control: no-store`, returning `Response.json({ ok: true }, { status: 200, headers })`.
2. Update `main/public/src/faceit-auth.js`:
   - Inspect the existing `renderLoggedIn` function and login-card selectors in `main/public/src/faceit-auth.js`.
   - In `renderLoggedIn`:
     - Keep adding `sso-logged-in` to `#sso-overlay` and displaying `#sso-profile` with the player summary, ESEA status, and team/roster.
     - Hide all old login elements/dividers/buttons inside `.sso-card` (without removing them from the DOM): `#sso-title`, `#faceitname`, `#sso-desc`, `#faceitLoginLink`, `.remember`, and `#useSteam` (setting `style.display = "none"` on each if present; leave `.sso-close` visible). Do not overwrite `#sso-title`'s original text, or if already saved/changed, ensure the original text is preserved in a `dataset.origText` attribute before hiding.
     - Append a `<button type="button" id="sso-logout-btn" class="sso-logout-btn">Log out</button>` inside `#sso-profile`, and attach a `click` listener calling `logoutFaceit()`.
   - Add `renderLoggedOut()`:
     - Remove class `sso-logged-in` from `#sso-overlay`.
     - Clear `#sso-profile` (`innerHTML = ""`) and set `style.display = "none"`.
     - Restore `#sso-title` (`style.display = ""`, and restore `dataset.origText` if set), `#faceitname` (`style.display = ""`), `#sso-desc` (`style.display = ""`), `#faceitLoginLink` (`style.display = "inline-block"`), `.remember` (`style.display = ""`), and `#useSteam` (`style.display = ""`) so `.sso-card` looks and behaves identically to before login.
   - Add `async function logoutFaceit()`:
     - Disable `#sso-logout-btn` while the request runs.
     - Call `await fetch("/api/auth/faceit/logout", { method: "POST", credentials: "same-origin" })` inside a `try/finally` block, and call `renderLoggedOut()` once finished.
3. Update `main/public/src/front-end-styling.css`:
   - Add `.sso-logout-btn` styling at the end of the SSO section matching the card aesthetic (e.g., `margin-top: 8px; padding: 10px 16px; border: none; border-radius: 6px; background: #FF6900; color: #000; font-weight: bold; font-family: 'Play', sans-serif; cursor: pointer; width: 100%;` plus `:hover` and `:disabled` states).

## Constraints
- Do not modify `home.html`, `search.html`, or `top20.html` unless needed; keep all original `.sso-card` elements in the DOM so `renderLoggedOut()` restores them cleanly.
- Do not remove `.sso-close` when logged in.
- Do not alter `RAMENISSTUPID.js` or `RAMENISEVENMORESTUPID.js` Steam toggle behavior.
- No new npm dependencies.

## Acceptance check
cd main && npm run build
