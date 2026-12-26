# PLAN: SSO card nickname hover effects

## Goal
Add friendlier hover, focus and click effects to the nickname in the SSO card. CSS only.

## Files
- main/public/src/front-end-styling.css  (edit: the `.sso-nickname` and `.sso-flag` rules, about lines 743-762)

## Steps
1. In `main/public/src/front-end-styling.css`, delete this rule:
```css
.sso-nickname:hover {
  text-decoration: underline;
}
```
2. Where that rule was (after `.sso-nickname:visited` and before `.sso-flag`), insert exactly:
```css
.sso-nickname {
  position: relative;
  display: inline-block;
  padding-bottom: 3px;
  transition: color 0.25s ease, text-shadow 0.25s ease, transform 0.25s ease;
}

.sso-nickname::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(90deg, #FF6900, #ffb066);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.sso-nickname:hover,
.sso-nickname:focus-visible {
  color: #FF6900;
  text-shadow: 0 0 10px rgba(255, 105, 0, 0.55);
  transform: translateY(-2px);
}

.sso-nickname:hover::after,
.sso-nickname:focus-visible::after {
  transform: scaleX(1);
}

a.sso-nickname:focus-visible {
  outline: 2px solid #FF6900;
  outline-offset: 4px;
  border-radius: 4px;
}

a.sso-nickname:active {
  transform: translateY(0) scale(0.97);
}
```
3. After the existing `.sso-flag` rule, insert exactly:
```css
.sso-flag {
  display: inline-block;
  transform-origin: bottom left;
}

.sso-nickname:hover + .sso-flag,
.sso-nickname:focus-visible + .sso-flag {
  animation: sso-flag-wave 0.7s ease-in-out;
}

@keyframes sso-flag-wave {
  0%, 100% { transform: rotate(0deg) scale(1); }
  25% { transform: rotate(-14deg) scale(1.2); }
  50% { transform: rotate(10deg) scale(1.2); }
  75% { transform: rotate(-6deg) scale(1.1); }
}

@media (prefers-reduced-motion: reduce) {
  .sso-nickname,
  .sso-nickname::after {
    transition: none;
  }
  .sso-nickname:hover,
  .sso-nickname:focus-visible,
  a.sso-nickname:active {
    transform: none;
  }
  .sso-nickname:hover + .sso-flag,
  .sso-nickname:focus-visible + .sso-flag {
    animation: none;
  }
}
```

## Constraints
- Edit only `main/public/src/front-end-styling.css`. Do not change `faceit-auth.js` or any other rule.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
