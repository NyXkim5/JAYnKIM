import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { POST } from "@/app/api/unlock/route";
import { isUnlocked, safeNext, tokenFor } from "./lock";

afterEach(() => vi.unstubAllEnvs());

function attempt(passcode: string) {
  const body = new URLSearchParams({ passcode, next: "/projects?open=medvanta" });
  return POST(new NextRequest("http://site.test/api/unlock", { method: "POST", body }));
}

describe("projects lock", () => {
  it("unlocks with the passcode in any case, and with nothing else", async () => {
    vi.stubEnv("PROJECTS_PASSCODE", "open-sesame");
    expect(await isUnlocked((await tokenFor(" Open-Sesame ")) ?? undefined)).toBe(true);
    expect(await tokenFor("wrong")).toBeNull();
    expect(await isUnlocked("forged")).toBe(false);
    expect(await isUnlocked(undefined)).toBe(false);
  });

  it("stays locked when no passcode is configured", async () => {
    vi.stubEnv("PROJECTS_PASSCODE", "");
    expect(await tokenFor("")).toBeNull();
    expect(await isUnlocked("")).toBe(false);
  });

  it("redirects a locked visitor and lets an unlocked one through", async () => {
    vi.stubEnv("PROJECTS_PASSCODE", "open-sesame");
    const locked = await proxy(new NextRequest("http://site.test/projects?open=medvanta"));
    expect(locked.headers.get("location")).toBe("http://site.test/unlock?next=%2Fprojects%3Fopen%3Dmedvanta");
    const cookie = `projects_unlock=${await tokenFor("open-sesame")}`;
    const open = await proxy(new NextRequest("http://site.test/projects", { headers: { cookie } }));
    expect(open.headers.get("location")).toBeNull();
  });

  it("sets the cookie only for the right passcode", async () => {
    vi.stubEnv("PROJECTS_PASSCODE", "open-sesame");
    const good = await attempt("open-sesame");
    expect(good.headers.get("location")).toBe("http://site.test/projects?open=medvanta");
    expect(good.headers.get("set-cookie")).toContain("HttpOnly");
    const bad = await attempt("nope");
    expect(bad.headers.get("set-cookie")).toBeNull();
    expect(bad.headers.get("location")).toContain("/unlock?error=1");
  });

  it("refuses to redirect off the site", () => {
    expect(safeNext("//evil.test")).toBe("/projects");
    expect(safeNext("https://evil.test")).toBe("/projects");
    expect(safeNext("/work/cactus")).toBe("/work/cactus");
  });
});
