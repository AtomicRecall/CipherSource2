# PLAN: Verify ESEA division in SSO team header (all edits done; fix check path syntax)

## Goal
All four files were edited by the local coder and `npm run build` passes. The only failure was the acceptance check: Windows `findstr` cannot parse forward-slash paths (`lib/faceit-auth.ts`), so use backslash paths in the check. No code edits needed.

## Files
- main/lib/faceit-auth.ts  (already edited: `division` field + computation)
- main/app/api/auth/faceit/me/route.ts  (already edited: `division: null` fallback)
- main/public/src/faceit-auth.js  (already edited: `.sso-team-division` in `sso-team-head`)
- main/public/src/front-end-styling.css  (already edited: `.sso-team-division` CSS)

## Acceptance check
`cd main && npm run build && node --check public/src/faceit-auth.js && findstr /C:"division: null" lib\faceit-auth.ts && findstr /C:"sso-team-division" public\src\faceit-auth.js && findstr /C:"sso-team-division" public\src\front-end-styling.css && findstr /C:"division: null" app\api\auth\faceit\me\route.ts`
