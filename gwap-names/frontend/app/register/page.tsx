"use client";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useRegisterName } from "../../lib/api";
import { validateName } from "@gwap/names-sdk";

type Step = "name" | "metadata" | "confirm" | "done";

export default function RegisterPage() {
  const { publicKey } = useWallet();
  const { registerName } = useRegisterName();

  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sig, setSig] = useState("");

  const nameValidation = validateName(name);

  async function handleRegister() {
    if (!publicKey) return;
    setLoading(true);
    setError("");
    try {
      const result = await registerName(name, description, imageFile ?? undefined);
      setSig(result.sig);
      setStep("done");
    } catch (err: any) {
      setError(err.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 pt-24 pb-16 max-w-2xl mx-auto">
      <p className="text-xs text-green-gwap tracking-[0.3em] mb-8 opacity-60">
        [REGISTER] CLAIM A .GWAP NAME
      </p>

      {/* Step indicators */}
      <div className="flex gap-8 mb-12">
        {(["name", "metadata", "confirm"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`text-xs font-bold ${
                step === s || step === "done"
                  ? "text-green-gwap"
                  : "text-white/20"
              }`}
            >
              [{String(i + 1).padStart(2, "0")}]
            </span>
            <span className="text-xs text-white/40 uppercase tracking-wider">{s}</span>
          </div>
        ))}
      </div>

      {!publicKey ? (
        <div className="border border-white/10 p-8 text-center">
          <p className="text-white/40 text-sm mb-6">Connect wallet to continue</p>
          <WalletMultiButton className="!bg-green-gwap !text-black !font-bold !rounded-none !text-sm" />
        </div>
      ) : step === "name" ? (
        <div>
          <label className="text-xs text-white/40 tracking-widest block mb-3">
            ENTER NAME
          </label>
          <div className="flex items-center border border-white/10 focus-within:border-green-gwap transition-colors">
            <input
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase())}
              placeholder="yourname"
              className="bg-transparent flex-1 px-4 py-3 text-sm outline-none font-mono placeholder:text-white/20"
            />
            <span className="px-4 text-green-gwap text-sm opacity-60">.gwap</span>
          </div>
          {name && !nameValidation.valid && (
            <p className="text-red-400 text-xs mt-2">{nameValidation.error}</p>
          )}
          {name && nameValidation.valid && (
            <p className="text-green-gwap text-xs mt-2 opacity-60">✓ Valid name format</p>
          )}
          <button
            onClick={() => setStep("metadata")}
            disabled={!nameValidation.valid}
            className="mt-8 bg-green-gwap text-black font-bold text-sm px-8 py-3 disabled:opacity-20 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            NEXT →
          </button>
        </div>
      ) : step === "metadata" ? (
        <div>
          <p className="text-xs text-white/40 tracking-widest mb-6">
            METADATA FOR{" "}
            <span className="text-green-gwap">{name}.gwap</span>
          </p>
          <div className="space-y-6">
            <div>
              <label className="text-xs text-white/40 tracking-widest block mb-2">
                DESCRIPTION (OPTIONAL)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Who are you in the GWAP ecosystem?"
                className="bg-transparent w-full border border-white/10 px-4 py-3 text-sm outline-none font-mono placeholder:text-white/20 focus:border-green-gwap transition-colors resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-white/40 tracking-widest block mb-2">
                AVATAR (OPTIONAL)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="text-xs text-white/40 file:bg-white/5 file:border-0 file:text-white/60 file:text-xs file:px-4 file:py-2 file:mr-4 file:cursor-pointer"
              />
            </div>
          </div>
          <div className="flex gap-4 mt-8">
            <button
              onClick={() => setStep("name")}
              className="border border-white/10 text-white/40 text-sm px-6 py-3 hover:border-white/30 transition-colors"
            >
              ← BACK
            </button>
            <button
              onClick={() => setStep("confirm")}
              className="bg-green-gwap text-black font-bold text-sm px-8 py-3 hover:opacity-90 transition-opacity"
            >
              NEXT →
            </button>
          </div>
        </div>
      ) : step === "confirm" ? (
        <div>
          <p className="text-xs text-white/40 tracking-widest mb-8">CONFIRM REGISTRATION</p>
          <div className="border border-white/10 p-6 space-y-4 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-white/40">Name</span>
              <span className="text-green-gwap font-bold">{name}.gwap</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/40">Owner</span>
              <span className="font-mono text-xs text-white/60">
                {publicKey.toBase58().slice(0, 8)}…{publicKey.toBase58().slice(-6)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/40">Description</span>
              <span className="text-white/60 text-xs max-w-xs text-right">
                {description || "—"}
              </span>
            </div>
          </div>
          {error && <p className="text-red-400 text-xs mb-4">{error}</p>}
          <div className="flex gap-4">
            <button
              onClick={() => setStep("metadata")}
              className="border border-white/10 text-white/40 text-sm px-6 py-3 hover:border-white/30 transition-colors"
            >
              ← BACK
            </button>
            <button
              onClick={handleRegister}
              disabled={loading}
              className="bg-green-gwap text-black font-bold text-sm px-8 py-3 disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              {loading ? "MINTING…" : "CONFIRM & MINT →"}
            </button>
          </div>
        </div>
      ) : (
        <div className="border border-green-gwap/30 p-8 text-center">
          <div className="pulse-dot mx-auto mb-6" />
          <h2 className="text-green-gwap font-black text-2xl mb-2">
            {name}.gwap IS YOURS
          </h2>
          <p className="text-white/40 text-xs mb-6">Name registered on-chain</p>
          <a
            href={`https://solscan.io/tx/${sig}?cluster=devnet`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-gwap text-xs underline underline-offset-4"
          >
            View transaction →
          </a>
        </div>
      )}
    </div>
  );
}
