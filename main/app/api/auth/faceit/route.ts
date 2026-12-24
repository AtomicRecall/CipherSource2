import {
  getRedirectUri,
  getRequestOrigin,
  createPkcePair,
  createOAuthState,
  FACEIT_CLIENT_ID,
  FACEIT_AUTHORIZE_URL,
} from "../../../../lib/faceit-auth";

export async function GET(req: Request) {
  const { verifier, challenge } = await createPkcePair();
  const state = createOAuthState();

  const params = new URLSearchParams({
    response_type: "code",
    client_id: FACEIT_CLIENT_ID,
    redirect_uri: getRedirectUri(req),
    scope: "openid profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    redirect_popup: "true",
  });

  const secure = getRequestOrigin(req).startsWith("https://") ? "; Secure" : "";

  const headers = new Headers({
    Location: `${FACEIT_AUTHORIZE_URL}?${params.toString()}`,
    "Cache-Control": "no-store",
  });
  headers.append(
    "Set-Cookie",
    `faceit_oauth_state=${state}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}`
  );
  headers.append(
    "Set-Cookie",
    `faceit_pkce_verifier=${verifier}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}`
  );
  const remember = new URL(req.url).searchParams.get("remember") === "1" ? "1" : "0";
  headers.append(
    "Set-Cookie",
    `faceit_remember=${remember}; Path=/api/auth/faceit; HttpOnly; SameSite=Lax; Max-Age=600${secure}`
  );

  return new Response(null, { status: 302, headers });
}
