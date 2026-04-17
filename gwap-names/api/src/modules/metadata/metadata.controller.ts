import {
  BadRequestException,
  Body,
  Controller,
  InternalServerErrorException,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { MetadataService } from "./metadata.service";

@Controller("metadata")
export class MetadataController {
  constructor(private readonly metadataService: MetadataService) {}

  @Post()
  @UseInterceptors(FileInterceptor("image", { limits: { fileSize: 5_000_000 } }))
  async uploadMetadata(
    @UploadedFile() image: Express.Multer.File,
    @Body("name") name: string,
    @Body("description") description: string,
    @Body("attributes") attributesRaw?: string
  ) {
    if (!name) throw new BadRequestException("name is required");

    let attributes: object[] = [];
    if (attributesRaw) {
      try {
        attributes = JSON.parse(attributesRaw);
      } catch {
        throw new BadRequestException("attributes must be valid JSON");
      }
    }

    try {
      const uri = await this.metadataService.uploadMetadata({
        name,
        description: description ?? "",
        image,
        attributes,
      });
      return { uri };
    } catch (err) {
      throw new InternalServerErrorException("Metadata upload failed: " + err.message);
    }
  }
}
