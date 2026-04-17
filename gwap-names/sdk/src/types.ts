import { PublicKey } from "@solana/web3.js";

export interface NameRecord {
  owner: PublicKey;
  name: string;
  metadataUri: string;
  registeredAt: number;
  updatedAt: number;
  bump: number;
}

export interface ReverseRecord {
  name: string;
  bump: number;
}

export interface RegistryConfig {
  authority: PublicKey;
  treasury: PublicKey;
  feeLamports: bigint;
  totalRegistered: bigint;
  bump: number;
}

export interface NameMetadata {
  name: string;
  description: string;
  image?: string;
  attributes?: Array<{ trait_type: string; value: string }>;
  properties?: {
    category: string;
    created_by: string;
  };
}

export interface RegisterNameParams {
  name: string;
  owner: PublicKey;
  metadataUri: string;
}

export interface TransferNameParams {
  name: string;
  owner: PublicKey;
  newOwner: PublicKey;
}
