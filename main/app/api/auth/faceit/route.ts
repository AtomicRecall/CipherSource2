import { getRedirectUri } from "../../../../lib/faceit-auth";

export async function GET(req: Request) {
  const params = new URLSearchParams({
    client_id: "fc47747f-a252-4e38-b3be-028626a8a06e",
    redirect_uri: getRedirectUri(req),
    response_type: "code",
    scope: "openid profile",
  });

  return Response.redirect(
    `https://accounts.faceit.com/oauth/authorize?${params.toString()}`
  );
}
