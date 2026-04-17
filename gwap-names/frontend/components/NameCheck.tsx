"use client";
import { useState } from "react";
import Link from "next/link";
import { checkAvailability } from "../lib/api";
import { validateName } from "@gwap/names-sdk";

export function NameCheck() {
  const [value, setValue] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  const validation = validateName(value);

  async function check() {
    if (!validation.valid) return;
    setChecking(true);
    try {
      const result = await checkAvailability(value);
      setAvailable(result);
    } catch {
      setAvailable(null);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="max-w-lg">
      <div className="flex border border-white/10 focus-within:border-green-gwap transition-colors">
        <span className="px-4 py-3 text-green-gwap text-sm opacity-40 select-none">$</span>
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value.toLowerCase());
            setAvailable(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="yourname"
          className="bg-transparent flex-1 py-3 text-sm outline-none font-mono placeholder:text-white/15"
        />
        <span className="px-3 py-3 text-white/20 text-sm select-none">.gwap</span>
        <button
          onClick={check}
          disabled={!validation.valid || checking}
          className="px-5 text-xs font-bold tracking-widest text-green-gwap disabled:opacity-20 hover:bg-green-gwap/10 transition-colors border-l border-white/10"
        >
          {checking ? "…" : "CHECK"}
        </button>
      </div>

      {value && !validation.valid && (
        <p className="text-red-400/70 text-xs mt-2 pl-8">{validation.error}</p>
      )}

      {available === true && (
        <div className="mt-3 flex items-center justify-between pl-8">
          <span className="text-green-gwap text-xs">
            ✓ {value}.gwap is available
          </span>
          <Link
            href={`/register?name=${value}`}
            className="text-xs text-black bg-green-gwap px-4 py-1 font-bold hover:opacity-90 transition-opacity"
          >
            CLAIM →
          </Link>
        </div>
      )}

      {available === false && (
        <p className="text-white/30 text-xs mt-2 pl-8">
          ✗ {value}.gwap is taken —{" "}
          <Link href="/search" className="text-green-gwap underline underline-offset-2">
            search similar names
          </Link>
        </p>
      )}
    </div>
  );
}
