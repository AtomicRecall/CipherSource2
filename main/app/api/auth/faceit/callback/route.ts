import {
  getRedirectUri,
  getRequestOrigin,
  checkEseaLeague,
  escapeHtml,
  ESEA_CURRENT_SEASON,
  FACEIT_CLIENT_ID,
  FACEIT_CLIENT_SECRET,
  FACEIT_TOKEN_URL,
  FACEIT_USERINFO_URL,
  readCookie,
} from "../../../../../lib/faceit-auth";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const origin = getRequestOrigin(req);
  const redirectUri = getRedirectUri(req);
  const cookieHeader = req.headers.get("cookie") || "";
  const stateParam = url.searchParams.get("state");
  const stateCookie = readCookie(cookieHeader, "faceit_oauth_state");
  const codeVerifier = readCookie(cookieHeader, "faceit_pkce_verifier");

  function htmlPage(title: string, lines: string[], cookies: string[] = []) {
    const bodyLines = lines.map((line) => `<p>${line}</p>`).join("");
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
</head>
<body style="background-color:#ffffff;color:#000000">
  <h1>${escapeHtml(title)}</h1>
  ${bodyLines}
  <p><a href="${origin}/home">Back to home</a></p>
</body>
</html>`;
    const headers = new Headers({
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    for (const c of cookies) {
      headers.append("Set-Cookie", c);
    }
    return new Response(html, { status: 200, headers });
  }

  function clearOAuthCookies(origin: string): string[] {
    const secure = origin.startsWith("https://") ? "; Secure" : "";
    return [
      `faceit_oauth_state=; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
      `faceit_pkce_verifier=; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
      `faceit_remember=; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    ];
  }

  if (error || !code) {
    return htmlPage("FACEIT Login Failed", [
      "No authorization code was returned.",
      `FACEIT error: <strong>${escapeHtml(error || "none")}</strong>`,
      `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`,
    ], clearOAuthCookies(origin));
  }

  if (!stateCookie || !stateParam || stateCookie !== stateParam) {
    return htmlPage("FACEIT Login Failed", [
      "Login session expired or the OAuth state did not match.",
      `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`,
    ], clearOAuthCookies(origin));
  }

  try {
    // Exchange code → token (HTTP Basic client auth + PKCE)
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: FACEIT_CLIENT_ID,
    });
    if (codeVerifier) {
      body.set("code_verifier", codeVerifier);
    }

    const tokenRes = await fetch(FACEIT_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${FACEIT_CLIENT_ID}:${FACEIT_CLIENT_SECRET}`).toString("base64")}`,
      },
      body,
    });

    const tokenText = await tokenRes.text();
    let tokenData: any = {};
    try {
      tokenData = JSON.parse(tokenText);
    } catch {
      tokenData = {};
    }

    if (!tokenData.access_token) {
      return htmlPage("FACEIT Login Failed", [
        "Token exchange did not return an access token.",
        `Token endpoint HTTP status: <strong>${tokenRes.status}</strong>`,
        `FACEIT error: <strong>${escapeHtml(tokenData.error || "none")}</strong> ${escapeHtml(tokenData.error_description || "")}`,
        `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`,
      ], clearOAuthCookies(origin));
    }

    // Fetch FACEIT profile
    let profile = await fetch(
      "https://open.faceit.com/data/v4/players/me",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    ).then(async (profileRes) => {
      if (!profileRes.ok) return null;
      const p = await profileRes.json();
      if (p && p.player_id) return p;
      return null;
    });

    if (!profile) {
      const infoRes = await fetch(FACEIT_USERINFO_URL, {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });
      if (!infoRes.ok) {
        return htmlPage("FACEIT Login Failed", [
          "Could not fetch FACEIT profile.",
          `Profile endpoint HTTP status: <strong>${infoRes.status}</strong>`,
          `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`,
        ], clearOAuthCookies(origin));
      }
      const info = await infoRes.json();
      profile = {
        ...info,
        player_id: info.player_id || info.guid || info.sub || null,
        nickname: info.nickname || info.name || info.preferred_username || null,
      };
    }

    const esea = await checkEseaLeague(profile);

    const isSecure = origin.startsWith("https://");
    const maxAge = readCookie(cookieHeader, "faceit_remember") === "1" ? "; Max-Age=2592000" : "";
    const sessionCookie = `faceit_session=${encodeURIComponent(
      JSON.stringify(profile)
    )}; Path=/; HttpOnly; SameSite=Lax${maxAge}${
      isSecure ? "; Secure" : ""
    }`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>FACEIT Login Successful</title>
</head>
<body style="background-color:#ffffff;color:#000000">
  <h1>FACEIT Login Successful</h1>
  <p>FACEIT name: <strong>${escapeHtml(profile.nickname)}</strong></p>
  <p>FACEIT player id: <strong>${escapeHtml(profile.player_id)}</strong></p>
  <p>Plays in ESEA League: <strong>${esea.playing ? "Yes" : "No"}</strong></p>
  <p>${escapeHtml(
    esea.note
  )}${esea.teamName ? ` — team: ${escapeHtml(esea.teamName)}` : ""}</p>
  <p>ESEA season checked: ${ESEA_CURRENT_SEASON}</p>
  <p>Teams checked: ${esea.teamsChecked}</p>
  <p>Redirect URI used: ${escapeHtml(redirectUri)}</p>
  <p>Detected origin: ${escapeHtml(origin)}</p>
  <p><a href="${origin}/home">Back to home</a></p>
</body>
</html>`;

    const successHeaders = new Headers({
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    successHeaders.append("Set-Cookie", sessionCookie);
    for (const c of clearOAuthCookies(origin)) {
      successHeaders.append("Set-Cookie", c);
    }
    return new Response(html, { status: 200, headers: successHeaders });
  } catch (err) {
    const errorHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>FACEIT Login Error</title>
</head>
<body style="background-color:#ffffff;color:#000000">
  <h1>FACEIT Login Error</h1>
  <p>${escapeHtml(err instanceof Error ? err.message : String(err))}</p>
  <p>Origin: ${escapeHtml(origin)}</p>
  <p>Redirect URI used: ${escapeHtml(redirectUri)}</p>
  <p><a href="${origin}/home">Back to home</a></p>
</body>
</html>`;
    return new Response(errorHtml, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}
