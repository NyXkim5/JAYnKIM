import { NextResponse, type NextRequest } from "next/server";
import { LOCK_COOKIE, safeNext, tokenFor } from "@/features/lock/lock";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const next = safeNext(String(form.get("next") ?? ""));
  const token = await tokenFor(String(form.get("passcode") ?? ""));
  if (!token) {
    const retry = new URL("/unlock", req.url);
    retry.searchParams.set("error", "1");
    retry.searchParams.set("next", next);
    return NextResponse.redirect(retry, 303);
  }
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  const secure = process.env.NODE_ENV === "production";
  res.cookies.set(LOCK_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, maxAge: THIRTY_DAYS, path: "/" });
  return res;
}
