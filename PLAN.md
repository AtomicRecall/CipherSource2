# PLAN: Make "Remember me" control the login cookie lifetime

## Goal
With "Remember me" ticked, `faceit_session` lasts 30 days; unticked, it is a browser-session cookie.

## Files
- main/public/src/faceit-auth.js  (edit: `startFaceitLogin`)
- main/app/api/auth/faceit/route.ts  (edit: `GET`)
- main/app/api/auth/faceit/callback/route.ts  (edit: `GET`, `clearOAuthCookies`)

## Steps
1. In `main/public/src/faceit-auth.js`, in `startFaceitLogin`, replace the line `window.location.href = href || "/api/auth/faceit";` with:
```js
  const remember = document.getElementById("remember-me");
  const flag = remember && remember.checked ? "1" : "0";
  window.location.href = (href || "/api/auth/faceit") + "?remember=" + flag;
```
2. In `main/app/api/auth/faceit/route.ts`, in `GET`, after the two existing `headers.append("Set-Cookie", ...)` calls, add:
```ts
  const remember = new URL(req.url).searchParams.get("remember") === "1" ? "1" : "0";
  headers.append(
    "Set-Cookie",
    `faceit_remember=${remember}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}`
  );
```
3. In `main/app/api/auth/faceit/callback/route.ts`, in `clearOAuthCookies`, add a third array entry:
```ts
      `faceit_remember=; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
```
4. In the same file, replace the `const sessionCookie = ...` statement with:
```ts
    const maxAge = readCookie(cookieHeader, "faceit_remember") === "1" ? "; Max-Age=2592000" : "";
    const sessionCookie = `faceit_session=${encodeURIComponent(
      JSON.stringify(profile)
    )}; Path=/; HttpOnly; SameSite=Lax${maxAge}${
      isSecure ? "; Secure" : ""
    }`;
```

## Constraints
- Change nothing else. No new dependencies.

## Acceptance check
`cd main && npm run build`
