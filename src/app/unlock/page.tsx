import Link from "next/link";
import { safeNext } from "@/features/lock/lock";

export const metadata = { title: "Locked", robots: { index: false } };

type Search = Promise<{ next?: string; error?: string }>;

export default async function UnlockPage({ searchParams }: { searchParams: Search }) {
  const { next, error } = await searchParams;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0a0a0a] px-6 font-mono text-white">
      <h1 className="text-[11px] uppercase tracking-[0.3em] text-white/60">Projects are locked</h1>
      <form method="post" action="/api/unlock" className="flex gap-3">
        <input type="hidden" name="next" value={safeNext(next ?? null)} />
        <input type="password" name="passcode" required autoFocus aria-label="Passcode" placeholder="passcode" className="border-b border-white/30 bg-transparent px-1 py-2 text-sm outline-none focus:border-[#ff69b4]" />
        <button type="submit" className="text-[11px] uppercase tracking-[0.2em] text-[#ff69b4]">Enter</button>
      </form>
      {error && <p role="alert" className="text-xs text-[#ff69b4]">Wrong passcode.</p>}
      <Link href="/" className="text-[11px] uppercase tracking-[0.2em] text-white/50 underline underline-offset-4">Back</Link>
    </main>
  );
}
