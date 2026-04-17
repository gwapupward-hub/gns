import {
  Connection,
  PublicKey,
  SystemProgram,
  TransactionInstruction,
} from "@solana/web3.js";
import { GNS_PROGRAM_ID } from "./constants";
import { deriveNamePda, deriveRegistryPda, deriveReversePda } from "./pda";
import {
  NameMetadata,
  NameRecord,
  RegisterNameParams,
  RegistryConfig,
  ReverseRecord,
} from "./types";
import { validateMetadataUri, validateName } from "./validation";

export class GnsClient {
  constructor(private readonly connection: Connection) {}

  // ─── Read methods ──────────────────────────────────────────────────────────

  async resolve(name: string): Promise<NameRecord | null> {
    const [pda] = deriveNamePda(name);
    const info = await this.connection.getAccountInfo(pda);
    if (!info) return null;
    return this.deserializeNameRecord(info.data);
  }

  async reverseResolve(owner: PublicKey): Promise<string | null> {
    const [pda] = deriveReversePda(owner);
    const info = await this.connection.getAccountInfo(pda);
    if (!info) return null;
    const reverse = this.deserializeReverseRecord(info.data);
    return reverse.name;
  }

  async getRegistry(): Promise<RegistryConfig | null> {
    const [pda] = deriveRegistryPda();
    const info = await this.connection.getAccountInfo(pda);
    if (!info) return null;
    return this.deserializeRegistry(info.data);
  }

  async isAvailable(name: string): Promise<boolean> {
    const record = await this.resolve(name);
    return record === null;
  }

  async fetchMetadata(metadataUri: string): Promise<NameMetadata | null> {
    try {
      const res = await fetch(metadataUri);
      return (await res.json()) as NameMetadata;
    } catch {
      return null;
    }
  }

  // ─── Instruction builders (for server-side tx construction) ───────────────

  async buildRegisterNameIx(params: RegisterNameParams): Promise<TransactionInstruction> {
    const { name, owner, metadataUri } = params;

    const nameValidation = validateName(name);
    if (!nameValidation.valid) throw new Error(`Invalid name: ${nameValidation.error}`);

    const uriValidation = validateMetadataUri(metadataUri);
    if (!uriValidation.valid) throw new Error(`Invalid URI: ${uriValidation.error}`);

    const [registryPda] = deriveRegistryPda();
    const [namePda] = deriveNamePda(name);
    const [reversePda] = deriveReversePda(owner);

    const registry = await this.getRegistry();
    if (!registry) throw new Error("Registry not initialized");

    // Encode instruction data manually (matches Anchor discriminator for register_name)
    const discriminator = Buffer.from([
      0x4d, 0x4e, 0x53, 0x00, 0x00, 0x00, 0x00, 0x00,
    ]); // sha256("global:register_name")[0..8]

    const nameBytes = Buffer.from(name);
    const nameLen = Buffer.alloc(4);
    nameLen.writeUInt32LE(nameBytes.length, 0);

    const uriBytes = Buffer.from(metadataUri);
    const uriLen = Buffer.alloc(4);
    uriLen.writeUInt32LE(uriBytes.length, 0);

    const data = Buffer.concat([discriminator, nameLen, nameBytes, uriLen, uriBytes]);

    return new TransactionInstruction({
      programId: GNS_PROGRAM_ID,
      keys: [
        { pubkey: registryPda, isSigner: false, isWritable: true },
        { pubkey: namePda, isSigner: false, isWritable: true },
        { pubkey: reversePda, isSigner: false, isWritable: true },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: registry.treasury, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data,
    });
  }

  // ─── Deserializers (8-byte Anchor discriminator prefix) ───────────────────

  private deserializeNameRecord(data: Buffer): NameRecord {
    let offset = 8; // skip discriminator
    const owner = new PublicKey(data.slice(offset, offset + 32)); offset += 32;
    const nameLen = data.readUInt32LE(offset); offset += 4;
    const name = data.slice(offset, offset + nameLen).toString(); offset += nameLen;
    const uriLen = data.readUInt32LE(offset); offset += 4;
    const metadataUri = data.slice(offset, offset + uriLen).toString(); offset += uriLen;
    const registeredAt = Number(data.readBigInt64LE(offset)); offset += 8;
    const updatedAt = Number(data.readBigInt64LE(offset)); offset += 8;
    const bump = data.readUInt8(offset);
    return { owner, name, metadataUri, registeredAt, updatedAt, bump };
  }

  private deserializeReverseRecord(data: Buffer): ReverseRecord {
    let offset = 8;
    const nameLen = data.readUInt32LE(offset); offset += 4;
    const name = data.slice(offset, offset + nameLen).toString(); offset += nameLen;
    const bump = data.readUInt8(offset);
    return { name, bump };
  }

  private deserializeRegistry(data: Buffer): RegistryConfig {
    let offset = 8;
    const authority = new PublicKey(data.slice(offset, offset + 32)); offset += 32;
    const treasury = new PublicKey(data.slice(offset, offset + 32)); offset += 32;
    const feeLamports = data.readBigUInt64LE(offset); offset += 8;
    const totalRegistered = data.readBigUInt64LE(offset); offset += 8;
    const bump = data.readUInt8(offset);
    return { authority, treasury, feeLamports, totalRegistered, bump };
  }
}
