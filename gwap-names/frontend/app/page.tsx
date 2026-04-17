"use client";
import Link from "next/link";
import { NameCheck } from "../components/NameCheck";

export default function Home() {
  return (
    <div className="min-h-screen px-6 pt-24 pb-16 max-w-5xl mx-auto">
      {/* Section number */}
      <p className="text-xs text-green-gwap tracking-[0.3em] mb-6 opacity-60">
        [00] GWAP NAME SERVICE
      </p>

      {/* Hero */}
      <div className="relative mb-16">
        <div className="absolute -left-4 top-0 bottom-0 w-px bg-green-gwap opacity-20" />
        <h1 className="text-5xl md:text-7xl font-black leading-none tracking-tight mb-6">
          CLAIM YOUR
          <br />
          <span className="text-green-gwap">ON-CHAIN</span>
          <br />
          IDENTITY.
        </h1>
        <p className="text-sm text-white/50 max-w-md leading-relaxed">
          GNS ties your Solana wallet to a human-readable name across the entire
          GWAP ecosystem — GwapScore, GwapSpot, DIMI, and every protocol that
          CPIs in.
        </p>
      </div>

      {/* Name check widget */}
      <div className="mb-24">
        <p className="text-xs tracking-widest text-white/30 mb-3">[01] CHECK AVAILABILITY</p>
        <NameCheck />
      </div>

      {/* Feature grid */}
      <div className="mb-24">
        <p className="text-xs tracking-widest text-white/30 mb-8">[02] WHY GNS</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5">
          {[
            {
              n: "01",
              title: "Portable Identity",
              body: "One name resolves to your wallet across every GWAP product.",
            },
            {
              n: "02",
              title: "Verifiable On-Chain",
              body: "Every name record lives on Solana. No custodian, no middleman.",
            },
            {
              n: "03",
              title: "Ecosystem Native",
              body: "GwapScore, DIMI, GwapSpot all CPI directly into GNS PDAs.",
            },
          ].map((f) => (
            <div key={f.n} className="bg-black p-8 relative bracket">
              <span className="text-green-gwap text-xs opacity-40 mb-4 block">
                [{f.n}]
              </span>
              <h3 className="font-bold text-sm mb-2">{f.title}</h3>
              <p className="text-white/40 text-xs leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="flex items-center gap-6">
        <Link
          href="/register"
          className="bg-green-gwap text-black font-bold text-sm px-8 py-3 hover:opacity-90 transition-opacity"
        >
          REGISTER NAME →
        </Link>
        <div className="flex items-center gap-2">
          <div className="pulse-dot" />
          <span className="text-xs text-white/30">Devnet live</span>
        </div>
      </div>
    </div>
  );
}
