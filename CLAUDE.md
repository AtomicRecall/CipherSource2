# CLAUDE.md

Cipher Source 2 (CS2): Next.js app in `main/` (team profile viewer/stats via FACEIT API) plus static HTML search pages in `main/public/`.

Commands (run in `main/`): `npm install`, `npm run dev`, `npm run build`, `npm start`, `npm run lint` (no test suite; `main/node_modules` may need installing first).

Brain.md and STATE.md are already in your project briefing: do not read them again unless you need lines it left out.

## Offload protocol
- The planner (you) does not write code bigger than a couple of lines: write `PLAN.md` in the project root using the plan template (Goal, Files, numbered Steps, Constraints, Acceptance check) naming exact files and functions under `main/`.
- The local coder model implements the plan through `offload.ps1`, runs the acceptance check, and retries. Leave the `Current task:` line in STATE.md alone.
- Acceptance check (cmd syntax, run from repo root): `cd main && npm run build` (add `&& npm run lint` only if lint is the goal; lint uses `--fix` so it edits files). If dependencies are missing, the check should first run `cd main && npm install && npm run build` (unverified: node_modules not installed in this checkout). Never build to %TEMP%.
- Tiny edits (1–2 lines) and brain files are edited directly and finished with `HANDOFF: check`.
