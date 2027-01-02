import { createClient } from "../../../lib/supabase/server";
import { NextResponse } from "next/server";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth?error=missing_code", request.url),
    );
  }

  const safeNext = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/profil";
  const { error } = await (
    await createClient()
  ).auth.exchangeCodeForSession(code);
  if (error) {
    const loginUrl = new URL("/auth", request.url);
    loginUrl.searchParams.set("error", "callback_failed");
    if (safeNext !== "/profil") loginUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(
    new URL(safeNext, request.url),
  );
}
