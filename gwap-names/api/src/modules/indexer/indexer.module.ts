import {
  Body,
  Controller,
  Headers,
  Module,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "crypto";
import { DB } from "../../db/database.module";
import { nameEvents } from "../../db/schema";
import { Inject } from "@nestjs/common";

@Controller("indexer")
class IndexerController {
  constructor(
    private readonly config: ConfigService,
    @Inject(DB) private readonly db: any
  ) {}

  @Post("webhook")
  async handleWebhook(
    @Headers("helius-signature") sig: string,
    @Body() body: any
  ) {
    this.verifyHmac(sig, JSON.stringify(body));

    const events = Array.isArray(body) ? body : [body];

    for (const event of events) {
      const eventType = this.classifyEvent(event);
      if (!eventType) continue;

      await this.db.insert(nameEvents).values({
        eventType,
        name: event.name ?? "",
        actor: event.feePayer ?? "",
        signature: event.signature ?? "",
        slot: event.slot ?? 0,
      });
    }

    return { ok: true };
  }

  private verifyHmac(signature: string, body: string) {
    const secret = this.config.get<string>("HELIUS_WEBHOOK_SECRET");
    if (!secret) return; // skip in dev if not configured

    const expected = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (signature !== expected) {
      throw new UnauthorizedException("Invalid webhook signature");
    }
  }

  private classifyEvent(event: any): string | null {
    const logs: string[] = event?.meta?.logMessages ?? [];
    if (logs.some((l) => l.includes("NameRegistered"))) return "registered";
    if (logs.some((l) => l.includes("NameTransferred"))) return "transferred";
    if (logs.some((l) => l.includes("NameReleased"))) return "released";
    if (logs.some((l) => l.includes("update_metadata"))) return "metadata_updated";
    return null;
  }
}

@Module({ controllers: [IndexerController] })
export class IndexerModule {}
