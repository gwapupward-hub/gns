"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

const links = [
  { href: "/", label: "HOME" },
  { href: "/register", label: "REGISTER" },
  { href: "/search", label: "SEARCH" },
  { href: "/profile", label: "PROFILE" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-green-gwap font-black text-sm tracking-wider">
            GNS
          </Link>
          <div className="hidden md:flex gap-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-xs tracking-widest transition-colors ${
                  pathname === l.href
                    ? "text-green-gwap"
                    : "text-white/30 hover:text-white/60"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <WalletMultiButton
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 0,
            fontSize: "11px",
            fontFamily: "JetBrains Mono, monospace",
            letterSpacing: "0.1em",
            height: "32px",
            padding: "0 16px",
            color: "rgba(255,255,255,0.6)",
          }}
        />
      </div>
    </nav>
  );
}
