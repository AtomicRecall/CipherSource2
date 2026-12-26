# PLAN: Apply Saved Team hover/focus effects to the whole `sso-saved-name` link

## Goal
Make the saved-team entry feel like one polished clickable card: wrap the avatar and team name inside `<a class="sso-saved-name">` and apply the hover/focus/active transition to that anchor (background, border, shadow, slide, avatar scale), rather than only recoloring the team name text.

## Files
- `main/public/src/faceit-auth.js` (edit: `renderSavedTeamsSection` row markup)
- `main/public/src/front-end-styling.css` (edit: `.sso-saved-*` link/row styles)

## Steps
1. In `main/public/src/faceit-auth.js` `renderSavedTeamsSection()` (~lines 240-264), keep creating `row`, `avatar`, `a` and `remove`, but make `a` the card containing both the avatar and a new `span.sso-saved-label`:
   - Set `a.href = "/" + encodeURIComponent(team.team_id)` and `a.title = team.name`.
   - Append `avatar` to `a`, then create `const label = el("span", "sso-saved-label"); label.textContent = team.name;` and append `label` to `a`.
   - Append `a` and `remove` directly to `row` (avatar is no longer a direct child of `row`).
2. In `main/public/src/front-end-styling.css` (~lines 1131-1160), replace the existing `.sso-saved-row`, `.sso-saved-avatar`, `.sso-saved-name` and `.sso-saved-name:hover` rules with:
   - `.sso-saved-row`: flex, `gap: 6px`, align-items center, no background/padding, `border-radius: 6px`.
   - `.sso-saved-name`: `flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 4px 6px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.03); color: #fff; font-size: 0.9rem; text-decoration: none; transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;`
   - `.sso-saved-name:visited { color: #fff; }`
   - `.sso-saved-label`: `flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color 0.2s ease;`
   - `.sso-saved-avatar`: keep 26px round cover image with `flex-shrink: 0` and add `transition: transform 0.2s ease, box-shadow 0.2s ease;`.
   - `.sso-saved-name:hover, .sso-saved-name:focus-visible`: keep `color: #fff; text-decoration: none;`, add `outline: none; background: rgba(255,105,0,0.16); border-color: #FF6900; box-shadow: 0 2px 10px rgba(255,105,0,0.3); transform: translateX(2px);`.
   - `.sso-saved-name:hover .sso-saved-label, .sso-saved-name:focus-visible .sso-saved-label { color: #FF6900; }`
   - `.sso-saved-name:hover .sso-saved-avatar, .sso-saved-name:focus-visible .sso-saved-avatar { transform: scale(1.08); box-shadow: 0 0 0 2px rgba(255,105,0,0.7); }`
   - `.sso-saved-name:active { transform: translateX(2px) scale(0.98); }`
3. Leave `.sso-saved-remove` behavior intact; add `align-self: center;` if needed so the remove button stays vertically centered beside the taller link.

## Constraints
- Keep the class names `sso-saved-name`, `sso-saved-avatar`, `sso-saved-row`, `sso-saved-remove` and the remove-button logic unchanged.
- Do not change storage, save/remove behavior, search-result buttons, or any other files.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
