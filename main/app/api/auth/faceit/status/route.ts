import {
  getRedirectUri,
  getRequestOrigin,
  ESEA_CURRENT_SEASON,
} from "../../../../../lib/faceit-auth";

export async function GET(req: Request) {
  return new Response(
    JSON.stringify(
      {
        origin: getRequestOrigin(req),
        redirectUri: getRedirectUri(req),
        envRedirectUri: Boolean(process.env.FACEIT_REDIRECT_URI),
        headers: {
          host: req.headers.get("host"),
          xForwardedHost: req.headers.get("x-forwarded-host"),
          xForwardedProto: req.headers.get("x-forwarded-proto"),
          forwarded: req.headers.get("forwarded"),
        },
        vercel: process.env.VERCEL === "1",
        eseaSeason: ESEA_CURRENT_SEASON,
        requestUrl: req.url,
      },
      null,
      2
    ),
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    }
  );
}
