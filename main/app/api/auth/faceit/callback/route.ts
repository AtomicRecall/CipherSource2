import {
  getRedirectUri,
  getRequestOrigin,
  checkEseaLeague,
  escapeHtml,
  ESEA_CURRENT_SEASON,
} from "../../../../../lib/faceit-auth";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const origin = getRequestOrigin(req);
  const redirectUri = getRedirectUri(req);

  function htmlPage(title: string, lines: string[]) {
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
    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  if (error || !code) {
    return htmlPage("FACEIT Login Failed", [
      "No authorization code was returned.",
      `FACEIT error: <strong>${escapeHtml(error || "none")}</strong>`,
      `Redirect URI used: <strong>${escapeHtml(redirectUri)}</strong>`,
    ]);
  }

  try {
    // Exchange code → token
    const tokenRes = await fetch(
      "https://api.faceit.com/auth/v1/oauth/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          client_id: "fc47747f-a252-4e38-b3be-028626a8a06e",
          client_secret: "wIVJZ74QTGEPSvdvPkVWr0P0r4vj8t2zZdUzaUZg",
          redirect_uri: redirectUri,
        }),
      }
    );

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
      ]);
    }

    // Fetch FACEIT profile
    const profileRes = await fetch(
      "https://open.faceit.com/data/v4/players/me",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    );

    if (!profileRes.ok) {
      return htmlPage("FACEIT Login Failed", [
        "Could not fetch FACEIT profile.",
        `Profile endpoint HTTP status: <strong>${profileRes.status}</strong>`,
      ]);
    }

    const profile = await profileRes.json();

    const esea = await checkEseaLeague(profile);

    const isSecure = origin.startsWith("https://");
    const cookie = `faceit_session=${encodeURIComponent(
      JSON.stringify(profile)
    )}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${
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

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Set-Cookie": cookie,
        "Cache-Control": "no-store",
      },
    });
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
