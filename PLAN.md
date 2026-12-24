# PLAN: Fix SSO card avatar, country flags and logout button width

## Goal
In the logged-in SSO card, show the player's avatar and correct country flags, show real ELO, and make the Log out button 20px narrower.

## Files
- main/public/src/faceit-auth.js  (edit: `countryCodeToFlag`)
- main/app/api/auth/faceit/me/route.ts  (edit: enrich profile before building the response)
- main/lib/faceit-auth.ts  (edit: `getPlayerSummary`)
- main/public/src/front-end-styling.css  (edit: `.sso-logout-btn`)

## Steps
1. In `main/public/src/faceit-auth.js`, in `countryCodeToFlag`, delete the line `const base = "A".charCodeAt(0);` and change the return to `return String.fromCodePoint(c.charCodeAt(0) + offset, c.charCodeAt(1) + offset);`.
2. In `main/app/api/auth/faceit/me/route.ts`, add `import { getFaceitHeaders } from "../../../../../config/api-keys";`.
3. In the same file, right after the `try/catch` that parses `profile` from the cookie and before `let esea`, add:
```ts
  if (profile?.player_id) {
    try {
      const res = await fetch(
        `https://open.faceit.com/data/v4/players/${encodeURIComponent(profile.player_id)}`,
        { headers: getFaceitHeaders(), cache: "no-store", signal: AbortSignal.timeout(5000) }
      );
      if (res.ok) profile = { ...profile, ...(await res.json()) };
    } catch {
      // keep the cookie profile
    }
  }
```
4. In `main/lib/faceit-auth.ts`, in `getPlayerSummary`:
   - change the `avatar` line to `avatar: profile?.avatar || profile?.picture || null,`
   - change the `elo` line to `elo: game?.faceit_elo ?? game?.elo ?? null,`
5. In `main/public/src/front-end-styling.css`, in the `.sso-logout-btn` rule only, change `width: 100%;` to `width: calc(100% - 20px);`.

## Constraints
- Change nothing else. No new dependencies. Keep existing ids and class names.

## Acceptance check
`cd main && npm install && npm run build`
