import useSWR from "swr";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

// ─── SWR hooks ───────────────────────────────────────────────────────────────

export function useNameRecord(name: string | null) {
  const { data, error, isLoading } = useSWR(
    name ? `${API}/names/resolve/${name}` : null,
    fetcher
  );
  return { record: data, error, loading: isLoading };
}

export function useAvailability(name: string | null) {
  const { data, isLoading } = useSWR(
    name ? `${API}/names/available/${name}` : null,
    fetcher
  );
  return { available: data?.available ?? null, loading: isLoading };
}

export function useNamesByOwner(wallet: string | undefined) {
  const { data, isLoading } = useSWR(
    wallet ? `${API}/names/owner/${wallet}` : null,
    fetcher
  );
  return { names: data ?? [], loading: isLoading };
}

// ─── Fetch helpers (non-hook) ────────────────────────────────────────────────

export async function checkAvailability(name: string): Promise<boolean> {
  const res = await fetch(`${API}/names/available/${name}`);
  const data = await res.json();
  return data.available;
}

export async function searchNames(query: string): Promise<any[]> {
  const res = await fetch(`${API}/names/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

export async function resolveName(name: string): Promise<any> {
  const res = await fetch(`${API}/names/resolve/${name}`);
  if (!res.ok) return null;
  return res.json();
}

export async function uploadNameMetadata(
  name: string,
  description: string,
  imageFile?: File
): Promise<string> {
  const form = new FormData();
  form.append("name", name);
  form.append("description", description);
  if (imageFile) form.append("image", imageFile);

  const res = await fetch(`${API}/metadata`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message ?? "Metadata upload failed");
  }
  const { uri } = await res.json();
  return uri;
}

export async function buildRegisterTx(
  name: string,
  owner: string,
  metadataUri: string
): Promise<string> {
  const res = await fetch(`${API}/names/register/tx`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, owner, metadataUri }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message ?? "Failed to build transaction");
  }
  const { transaction } = await res.json();
  return transaction;
}

// ─── Composite register hook ─────────────────────────────────────────────────

export function useRegisterName() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const registerName = async (
    name: string,
    description: string,
    imageFile?: File
  ) => {
    if (!publicKey) throw new Error("Wallet not connected");

    const metadataUri = await uploadNameMetadata(name, description, imageFile);
    const base64Tx = await buildRegisterTx(name, publicKey.toBase58(), metadataUri);

    const tx = Transaction.from(Buffer.from(base64Tx, "base64"));
    const sig = await sendTransaction(tx, connection, {
      skipPreflight: false,
      preflightCommitment: "confirmed",
    });

    await connection.confirmTransaction(sig, "confirmed");
    return { sig, metadataUri };
  };

  return { registerName };
}
