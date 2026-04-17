import { PublicKey } from "@solana/web3.js";

export const GNS_PROGRAM_ID = new PublicKey(
  "GNS1111111111111111111111111111111111111111"
);

export const REGISTRY_SEED = Buffer.from("registry");
export const NAME_SEED = Buffer.from("name");
export const REVERSE_SEED = Buffer.from("reverse");

export const MAX_NAME_LENGTH = 32;
export const MAX_METADATA_URI_LENGTH = 200;
