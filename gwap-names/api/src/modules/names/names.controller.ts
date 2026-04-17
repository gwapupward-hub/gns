import {
  BadRequestException,
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { IsString, Matches, IsUrl, MaxLength } from "class-validator";
import { NamesService } from "./names.service";

class RegisterTxDto {
  @IsString()
  @Matches(/^[a-z0-9-]{1,32}$/, {
    message: "Name must be lowercase alphanumeric or hyphens, max 32 chars",
  })
  name: string;

  @IsString()
  @Matches(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/, {
    message: "owner must be a valid Solana public key",
  })
  owner: string;

  @IsUrl()
  @MaxLength(200)
  metadataUri: string;
}

@Controller("names")
export class NamesController {
  constructor(private readonly namesService: NamesService) {}

  @Get("resolve/:name")
  async resolve(@Param("name") name: string) {
    const record = await this.namesService.resolve(name);
    if (!record) throw new BadRequestException(`Name "${name}" not found`);
    return record;
  }

  @Get("available/:name")
  async isAvailable(@Param("name") name: string) {
    const available = await this.namesService.isAvailable(name);
    return { name, available };
  }

  @Get("search")
  async search(@Query("q") query: string) {
    if (!query) throw new BadRequestException("q param required");
    return this.namesService.search(query);
  }

  @Get("owner/:wallet")
  async getByOwner(@Param("wallet") wallet: string) {
    return this.namesService.getByOwner(wallet);
  }

  @Get("primary/:wallet")
  async getPrimary(@Param("wallet") wallet: string) {
    const name = await this.namesService.getPrimaryName(wallet);
    return { wallet, primaryName: name };
  }

  @Post("register/tx")
  async buildRegisterTx(@Body() dto: RegisterTxDto) {
    try {
      const transaction = await this.namesService.buildRegisterTx(
        dto.name,
        dto.owner,
        dto.metadataUri
      );
      return { transaction, message: `Transaction built for .gwap name: ${dto.name}` };
    } catch (err) {
      if (err.message?.includes("already registered"))
        throw new BadRequestException(`Name "${dto.name}" is already taken`);
      if (err.message?.includes("Invalid name"))
        throw new BadRequestException(err.message);
      throw new InternalServerErrorException("Failed to build register transaction");
    }
  }
}
