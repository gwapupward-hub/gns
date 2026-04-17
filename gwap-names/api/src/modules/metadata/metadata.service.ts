import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

interface UploadInput {
  name: string;
  description: string;
  image?: Express.Multer.File;
  attributes?: object[];
}

@Injectable()
export class MetadataService {
  private readonly logger = new Logger(MetadataService.name);
  private readonly pinataJwt: string;
  private readonly usePinata: boolean;

  constructor(private readonly config: ConfigService) {
    this.pinataJwt = this.config.get<string>("PINATA_JWT") ?? "";
    this.usePinata = !!this.pinataJwt;
    if (!this.usePinata) {
      this.logger.warn("PINATA_JWT not set — using local CDN fallback");
    }
  }

  async uploadMetadata(input: UploadInput): Promise<string> {
    let imageUri = "";

    if (input.image) {
      imageUri = this.usePinata
        ? await this.uploadToPinata(input.image.buffer, input.image.originalname)
        : await this.saveLocally(input.image.buffer, input.image.originalname);
    }

    const metadata = {
      name: input.name,
      description: input.description,
      image: imageUri,
      attributes: input.attributes ?? [],
      properties: { category: "identity", created_by: "GwapNameService" },
    };

    const buf = Buffer.from(JSON.stringify(metadata, null, 2));
    const filename = `${input.name}-metadata.json`;

    const uri = this.usePinata
      ? await this.uploadToPinata(buf, filename, "application/json")
      : await this.saveLocally(buf, filename);

    this.logger.log(`Metadata uploaded: ${uri}`);
    return uri;
  }

  private async uploadToPinata(
    buffer: Buffer,
    filename: string,
    mimeType = "application/octet-stream"
  ): Promise<string> {
    const { default: FormData } = await import("form-data");
    const { default: fetch } = await import("node-fetch");

    const form = new FormData();
    form.append("file", buffer, { filename, contentType: mimeType });
    form.append("pinataMetadata", JSON.stringify({ name: filename }));

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.pinataJwt}`, ...form.getHeaders() },
      body: form,
    });

    if (!res.ok) throw new Error(`Pinata: ${await res.text()}`);
    const json = (await res.json()) as { IpfsHash: string };
    return `https://gateway.pinata.cloud/ipfs/${json.IpfsHash}`;
  }

  private async saveLocally(buffer: Buffer, filename: string): Promise<string> {
    const dir = join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const unique = `${randomUUID()}-${filename}`;
    await writeFile(join(dir, unique), buffer);
    const base = this.config.get<string>("API_BASE_URL") ?? "http://localhost:3001";
    return `${base}/uploads/${unique}`;
  }
}
