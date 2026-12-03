import Link from "next/link";
import BlockDodger from "@/components/games/BlockDodger";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Play Block Dodger Online Free | My Arcade",
  description:
    "Play Block Dodger free in your browser on desktop or mobile. Dodge falling blocks, beat levels, and set a new high score—no download required.",
};

export default function DodgerPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <Link href="/" className="text-sky-400 hover:underline text-sm">
          ← Back to Arcade
        </Link>
        <h1 className="text-xl font-bold tracking-wide">BLOCK DODGER</h1>
      </div>

      <BlockDodger />
    </main>
  );
}
