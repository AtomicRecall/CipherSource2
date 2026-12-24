# PLAN: Make the SSO team block a dropdown with season and season logo

## Goal
The `.sso-team` block becomes a clickable dropdown whose header shows the team avatar, team name, ESEA season and that season's logo; the roster shows when open.

## Files
- main/public/src/faceit-auth.js  (edit: team block in `renderLoggedIn`)
- main/public/src/front-end-styling.css  (edit: append rules)

## Steps
1. In `renderLoggedIn` in `main/public/src/faceit-auth.js`, change `const teamBlock = el("div", "sso-team");` to `const teamBlock = el("details", "sso-team");`.
2. Change `const teamHead = el("div", "sso-team-head");` to `const teamHead = el("summary", "sso-team-head");`.
3. Right after `teamHead.appendChild(teamName);` add:
```js
    const seasonNumber = data.esea && data.esea.season;
    if (seasonNumber != null) {
      const seasonBox = el("div", "sso-team-season");
      const seasonLabel = el("span");
      seasonLabel.textContent = "ESEA Season " + seasonNumber;
      const seasonLogo = el("img", "sso-season-logo");
      seasonLogo.src = "/images/S" + seasonNumber + "logo.png";
      seasonLogo.alt = "Season " + seasonNumber + " logo";
      seasonBox.appendChild(seasonLabel);
      seasonBox.appendChild(seasonLogo);
      teamHead.appendChild(seasonBox);
    }
```
4. Append to `main/public/src/front-end-styling.css`:
```css
.sso-team > summary {
  cursor: pointer;
  list-style: none;
  user-select: none;
  margin-bottom: 0;
}
.sso-team > summary::-webkit-details-marker {
  display: none;
}
.sso-team > summary::after {
  content: "\25BC";
  font-size: 0.7rem;
  color: #FF6900;
  transition: transform 0.2s;
}
.sso-team[open] > summary {
  margin-bottom: 8px;
}
.sso-team[open] > summary::after {
  transform: rotate(180deg);
}
.sso-team-season {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 0.8rem;
  color: #bbb;
  white-space: nowrap;
}
.sso-season-logo {
  width: 30px;
  height: auto;
}
```

## Constraints
- Change nothing else. No new dependencies. Keep existing ids and class names.

## Acceptance check
`cd main && npm run build`
