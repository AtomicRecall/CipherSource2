# PLAN: Add redirect_popup to FACEIT authorize URL

## Goal
FACEIT rejects the authorize request with "You must specify the redirect_popup parameter if you intend to redirect the opened page/popup"; add `redirect_popup=true` to the OAuth authorize query string.

## Files
- main/app/api/auth/faceit/route.ts  (edit: add `redirect_popup: "true"` to the `params` URLSearchParams in GET)

## Steps
1. Done by planner (tiny edit, one line added to `params` in `GET`).

## Constraints
- No other changes; keep existing params/cookies.

## Acceptance check
`cd main && npm run build`
