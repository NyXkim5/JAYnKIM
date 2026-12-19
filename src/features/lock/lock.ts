// The passcode lives in PROJECTS_PASSCODE, never in the repo, which is public.
// With no passcode set, nothing unlocks.
export const LOCK_COOKIE = "projects_unlock";

async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value.trim().toLowerCase()));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function tokenFor(attempt: string): Promise<string | null> {
  const passcode = process.env.PROJECTS_PASSCODE;
  if (!passcode) return null;
  const given = await digest(attempt);
  return given === (await digest(passcode)) ? given : null;
}

export async function isUnlocked(token: string | undefined): Promise<boolean> {
  const passcode = process.env.PROJECTS_PASSCODE;
  return Boolean(passcode && token) && token === (await digest(passcode ?? ""));
}

// Only ever send the visitor to a path on this site.
export function safeNext(next: string | null): string {
  return next && /^\/(?![/\\])/.test(next) ? next : "/projects";
}
