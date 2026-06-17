import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "./session";

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function requireAuth(): Promise<SessionPayload | NextResponse> {
  const session = await getSession();
  if (!session) return unauthorized();
  return session;
}

export function isErrorResponse(
  result: SessionPayload | NextResponse
): result is NextResponse {
  return result instanceof NextResponse;
}
