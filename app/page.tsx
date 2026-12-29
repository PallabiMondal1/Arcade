import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-2">My Arcade</h1>
      <p className="text-slate-400 mb-8">Select a game to play</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl">
        <Link
          href="/play/dodger"
          className="p-6 bg-slate-900 border border-slate-800 hover:border-sky-500 rounded-xl transition"
        >
          <div className="h-32 bg-slate-800 rounded-lg mb-4 flex items-center justify-center text-sky-400 font-mono text-lg">
            [ BLOCK DODGER ]
          </div>
          <h2 className="text-xl font-semibold">Block Dodger</h2>
          <p className="text-sm text-slate-400 mt-1">
            Dodge falling blocks and beat your high score.
          </p>
        </Link>
        <Link
          href="/play/snake"
          className="p-6 bg-slate-900 border border-slate-800 hover:border-sky-500 rounded-xl transition"
        >
          <div className="h-32 bg-slate-800 rounded-lg mb-4 flex items-center justify-center text-sky-400 font-mono text-lg">
            [ NEON SNAKE ]
          </div>
          <h2 className="text-xl font-semibold">NEON SNAKE</h2>
          <p className="text-sm text-slate-400 mt-1">
            Eat, grow longer, and survive the grid without biting your tail.
          </p>
        </Link>
      </div>
    </main>
  );
}
