import { Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  Connection,
  PublicKey,
  Transaction,
} from "@solana/web3.js";
import { GnsClient } from "@gwap/names-sdk";
import { eq, like } from "drizzle-orm";
import { DB } from "../../db/database.module";
import { names, reverseLookups } from "../../db/schema";

@Injectable()
export class NamesService {
  private readonly logger = new Logger(NamesService.name);
  private readonly connection: Connection;
  private readonly gnsClient: GnsClient;

  constructor(
    private readonly config: ConfigService,
    @Inject(DB) private readonly db: any
  ) {
    this.connection = new Connection(
      this.config.getOrThrow("SOLANA_RPC_URL"),
      "confirmed"
    );
    this.gnsClient = new GnsClient(this.connection);
  }

  async resolve(name: string) {
    // Try DB cache first
    const cached = await this.db
      .select()
      .from(names)
      .where(eq(names.name, name))
      .limit(1);

    if (cached.length) return cached[0];

    // Fallback to on-chain
    return this.gnsClient.resolve(name);
  }

  async isAvailable(name: string): Promise<boolean> {
    return this.gnsClient.isAvailable(name);
  }

  async search(query: string) {
    return this.db
      .select()
      .from(names)
      .where(like(names.name, `%${query}%`))
      .limit(20);
  }

  async getByOwner(owner: string) {
    return this.db
      .select()
      .from(names)
      .where(eq(names.owner, owner));
  }

  async getPrimaryName(owner: string): Promise<string | null> {
    const result = await this.db
      .select()
      .from(reverseLookups)
      .where(eq(reverseLookups.owner, owner))
      .limit(1);

    return result[0]?.primaryName ?? null;
  }

  async buildRegisterTx(
    name: string,
    owner: string,
    metadataUri: string
  ): Promise<string> {
    const ownerPubkey = new PublicKey(owner);

    const ix = await this.gnsClient.buildRegisterNameIx({
      name,
      owner: ownerPubkey,
      metadataUri,
    });

    const tx = new Transaction();
    tx.add(ix);

    const { blockhash, lastValidBlockHeight } =
      await this.connection.getLatestBlockhash("confirmed");

    tx.recentBlockhash = blockhash;
    tx.lastValidBlockHeight = lastValidBlockHeight;
    tx.feePayer = ownerPubkey;

    const serialized = tx.serialize({ requireAllSignatures: false });
    return serialized.toString("base64");
  }
}
