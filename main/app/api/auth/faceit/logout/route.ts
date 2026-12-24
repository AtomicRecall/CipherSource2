import { getRequestOrigin } from "../../../../../lib/faceit-auth";

function clearSessionResponse(req: Request): Response {
  const isSecure = getRequestOrigin(req).startsWith("https://");
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Set-Cookie":
      `faceit_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${
        isSecure ? "; Secure" : ""
      }`,
  });
  return Response.json({ ok: true }, { status: 200, headers });
}

export async function POST(req: Request) {
  return clearSessionResponse(req);
}

export async function GET(req: Request) {
  return clearSessionResponse(req);
}
