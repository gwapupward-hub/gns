"use client";
import { useState } from "react";
import Link from "next/link";
import { searchNames, checkAvailability } from "../../lib/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [availability, setAvailability] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch() {
    if (!query) return;
    setLoading(true);
    try {
      const [searchRes, avail] = await Promise.all([
        searchNames(query),
        checkAvailability(query),
      ]);
      setResults(searchRes);
      setAvailability(avail);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 pt-24 pb-16 max-w-2xl mx-auto">
      <p className="text-xs text-green-gwap tracking-[0.3em] mb-8 opacity-60">
        [SEARCH] FIND A NAME
      </p>

      <div className="flex border border-white/10 focus-within:border-green-gwap transition-colors mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value.toLowerCase())}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="search names…"
          className="bg-transparent flex-1 px-4 py-3 text-sm outline-none font-mono placeholder:text-white/20"
        />
        <button
          onClick={handleSearch}
          className="px-6 text-green-gwap text-xs font-bold tracking-widest hover:bg-green-gwap/10 transition-colors"
        >
          SEARCH
        </button>
      </div>

      {availability !== null && query && (
        <div
          className={`border p-4 mb-6 text-sm font-bold ${
            availability
              ? "border-green-gwap/40 text-green-gwap"
              : "border-white/10 text-white/40"
          }`}
        >
          {query}.gwap {availability ? "is available →" : "is taken"}
          {availability && (
            <Link href={`/register?name=${query}`} className="ml-4 underline">
              claim it
            </Link>
          )}
        </div>
      )}

      {loading && (
        <p className="text-white/30 text-xs tracking-widest animate-pulse">
          SCANNING CHAIN…
        </p>
      )}

      {results.length > 0 && (
        <div className="space-y-px">
          {results.map((r) => (
            <Link
              key={r.name}
              href={`/${r.name}`}
              className="flex items-center justify-between p-4 bg-white/[0.02] hover:bg-white/5 transition-colors group"
            >
              <span className="text-sm font-bold group-hover:text-green-gwap transition-colors">
                {r.name}.gwap
              </span>
              <span className="text-xs text-white/30 font-mono">
                {r.owner?.slice(0, 6)}…
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
