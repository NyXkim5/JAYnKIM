import { NextResponse, type NextRequest } from "next/server";
import { isUnlocked, LOCK_COOKIE } from "@/features/lock/lock";

export async function proxy(req: NextRequest) {
  if (await isUnlocked(req.cookies.get(LOCK_COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/unlock", req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

// The Projects tab and the case study addresses. Slugs with a dot are media
// files in public/projects and stay open.
export const config = {
  matcher: ["/projects", "/:persona(projects|work|design)/:slug([^.]+)"],
};
