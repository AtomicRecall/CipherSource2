# PLAN: Show the fantasy route's error

## Goal
When `/api/data/fantasy` fails, it returns the error as readable JSON and logs it, so the cause can be seen on the live site.

## Files
- main/app/api/data/fantasy/route.ts  (edit: the `GET` function)

## Steps
1. Rename the existing `export async function GET()` to `async function buildResponse()` and leave its body unchanged.
2. Add `export async function GET()` below it. It does `return await buildResponse();` inside `try`. In `catch (err: any)` it calls `console.error("fantasy route failed:", err);` and returns `NextResponse.json({ error: String(err?.message || err), where: String(err?.stack || "").split("\n").slice(0, 4) }, { status: 500 })`.

## Constraints
- Change nothing else. Keep `export const dynamic = "force-dynamic";`.

## Acceptance check
`cd main && npm run build`
