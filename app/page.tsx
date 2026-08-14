import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-scanlines relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_20%,rgba(124,92,255,0.15),transparent_60%)]" />

      <div className="relative flex flex-col items-center text-center max-w-md">
        <span className="font-mono text-xs tracking-[0.35em] text-cyan uppercase mb-4">No app — just a room code</span>
        <h1 className="font-display font-bold text-5xl sm:text-6xl leading-[0.95] mb-4">
          Clip<span className="text-pink">Party</span>
        </h1>
        <p className="text-ink-dim text-base mb-10 leading-relaxed">
          Turn the clips you'd send in a group chat into a game on the biggest screen in the room.
        </p>

        <div className="flex flex-col gap-3 w-full">
          <Link
            href="/host"
            className="w-full rounded-full bg-pink text-bg font-display font-bold py-4 text-lg shadow-glow hover:brightness-110 transition"
          >
            Host on this screen
          </Link>
          <Link
            href="/join"
            className="w-full rounded-full border-2 border-line text-ink font-display font-bold py-4 text-lg hover:border-violet transition"
          >
            Join with a code
          </Link>
        </div>

        <p className="text-ink-dim text-xs font-mono mt-8">
          Host picks the TV. Everyone else grabs their phone.
        </p>
      </div>
    </main>
  );
}
