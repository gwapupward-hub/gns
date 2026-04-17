import { PublicKey } from "@solana/web3.js";
import {
  GNS_PROGRAM_ID,
  NAME_SEED,
  REGISTRY_SEED,
  REVERSE_SEED,
} from "./constants";

export function deriveRegistryPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([REGISTRY_SEED], GNS_PROGRAM_ID);
}

export function deriveNamePda(name: string): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [NAME_SEED, Buffer.from(name)],
    GNS_PROGRAM_ID
  );
}

export function deriveReversePda(owner: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [REVERSE_SEED, owner.toBuffer()],
    GNS_PROGRAM_ID
  );
}
