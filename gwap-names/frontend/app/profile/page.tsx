"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import Link from "next/link";
import { useNamesByOwner } from "../../lib/api";

export default function ProfilePage() {
  const { publicKey } = useWallet();
  const { names, loading } = useNamesByOwner(publicKey?.toBase58());

  if (!publicKey) {
    return (
      <div className="min-h-screen px-6 pt-24 pb-16 max-w-2xl mx-auto text-center">
        <p className="text-xs text-green-gwap tracking-[0.3em] mb-8 opacity-60">
          [PROFILE] MY NAMES
        </p>
        <p className="text-white/30 text-sm mb-6">Connect your wallet to view your names</p>
        <WalletMultiButton className="!bg-green-gwap !text-black !font-bold !rounded-none !text-sm" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 pt-24 pb-16 max-w-2xl mx-auto">
      <p className="text-xs text-green-gwap tracking-[0.3em] mb-4 opacity-60">
        [PROFILE] MY NAMES
      </p>
      <p className="text-white/30 font-mono text-xs mb-10">
        {publicKey.toBase58()}
      </p>

      {loading ? (
        <p className="text-white/30 text-xs tracking-widest animate-pulse">LOADING…</p>
      ) : names.length === 0 ? (
        <div className="border border-white/5 p-8 text-center">
          <p className="text-white/30 text-sm mb-4">No names registered yet</p>
          <Link
            href="/register"
            className="text-green-gwap text-xs underline underline-offset-4"
          >
            Register your first name →
          </Link>
        </div>
      ) : (
        <div className="space-y-px">
          {names.map((n: any) => (
            <div
              key={n.name}
              className="flex items-center justify-between p-4 bg-white/[0.02] border-l-2 border-l-green-gwap/30"
            >
              <div>
                <Link
                  href={`/${n.name}`}
                  className="text-sm font-bold hover:text-green-gwap transition-colors"
                >
                  {n.name}.gwap
                </Link>
                <p className="text-white/30 text-xs mt-1">
                  Registered {new Date(n.registeredAt * 1000).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="pulse-dot" />
                <span className="text-xs text-white/20">active</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/register"
          className="text-green-gwap text-xs tracking-widest hover:underline"
        >
          + REGISTER ANOTHER NAME
        </Link>
      </div>
    </div>
  );
}
