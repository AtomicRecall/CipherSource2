# PLAN: SSO card level badges, roster ELO, and layout cleanup

## Goal
Show FACEIT level badges for the player and every roster member (with ELO), remove the ESEA box and Region row, and make the Log out button 20px narrower with a drop shadow.

## Files
- main/lib/faceit-auth.ts  (edit: `getTeamWithRoster`)
- main/public/src/faceit-auth.js  (edit: new `levelBadge` function, `renderLoggedIn`)
- main/public/src/front-end-styling.css  (edit: `.sso-logout-btn`, new classes)

## Steps
1. In `main/lib/faceit-auth.ts`, in `getTeamWithRoster`, replace the `const members = ...` statement with:
```ts
    const members = await Promise.all(
      (Array.isArray(json?.members) ? json.members : []).map(async (m: any) => {
        let player: any = null;
        if (m?.user_id || m?.player_id) {
          try {
            const r = await fetch(
              `https://open.faceit.com/data/v4/players/${encodeURIComponent(m.user_id || m.player_id)}`,
              { headers: getFaceitHeaders(), cache: "no-store", signal: AbortSignal.timeout(5000) }
            );
            if (r.ok) player = await r.json();
          } catch {
            // show the member without level/elo
          }
        }
        return {
          player_id: m?.user_id ?? m?.player_id ?? null,
          nickname: m?.nickname ?? null,
          avatar: m?.avatar || player?.avatar || null,
          country: m?.country || player?.country || null,
          membership: m?.membership ?? null,
          skill_level: player?.games?.cs2?.skill_level ?? null,
          elo: player?.games?.cs2?.faceit_elo ?? null,
        };
      })
    );
```
2. In `main/public/src/faceit-auth.js`, add above `renderLoggedIn`:
```js
function levelBadge(level) {
  const n = Number(level);
  if (!Number.isInteger(n) || n < 1 || n > 10) return null;
  const color = n === 1 ? "#eeeeee" : n <= 3 ? "#1ce400" : n <= 7 ? "#ffc800" : n <= 9 ? "#ff6309" : "#fe1f00";
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    '<circle cx="16" cy="16" r="16" fill="#1f1f22"/>' +
    '<g fill="none" stroke-width="3" transform="rotate(135 16 16)">' +
    '<circle cx="16" cy="16" r="12" stroke="#4b4e4e" stroke-dasharray="56.55 75.4"/>' +
    '<circle cx="16" cy="16" r="12" stroke="' + color + '" stroke-dasharray="' + (56.55 * n / 10).toFixed(2) + ' 75.4"/>' +
    '</g>' +
    '<text x="16" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="' + color + '">' + n + '</text>' +
    '</svg>';
  const img = el("img", "sso-level");
  img.src = "data:image/svg+xml," + encodeURIComponent(svg);
  img.alt = "Level " + n;
  img.title = "Level " + n;
  return img;
}
```
3. In `renderLoggedIn`, replace the `if (player.skill_level != null) { ... }` block with:
```js
  const ownBadge = levelBadge(player.skill_level);
  if (ownBadge) {
    const row = statRow("Skill level", "");
    row.querySelector(".sso-stat-value").appendChild(ownBadge);
    statRows.appendChild(row);
  }
```
4. In `renderLoggedIn`, delete the `if (player.region != null) { ... }` block.
5. In `renderLoggedIn`, delete everything that builds `eseaBox` (from `const eseaBox` through the `if (esea.teamName) { ... }` block), delete `profile.appendChild(eseaBox);`, and delete `const esea = data.esea || {};`.
6. In the roster loop, after `row.appendChild(info);` add:
```js
      const stats = el("div", "sso-member-stats");
      if (m.elo != null) {
        const elo = el("span", "sso-member-elo");
        elo.textContent = m.elo + " ELO";
        stats.appendChild(elo);
      }
      const badge10 = levelBadge(m.skill_level);
      if (badge10) stats.appendChild(badge10);
      row.appendChild(stats);
```
7. In `main/public/src/front-end-styling.css`, in `.sso-logout-btn`, change `width: calc(100% - 20px);` to `width: calc(100% - 40px);` and add `filter: drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.6));`.
8. In the same file, append:
```css
.sso-level {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  vertical-align: middle;
}
.sso-member-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.sso-member-elo {
  font-size: 0.8rem;
  color: #ddd;
  white-space: nowrap;
}
```

## Constraints
- Change nothing else. No new dependencies. Keep existing ids and class names.

## Acceptance check
`cd main && npm run build`
