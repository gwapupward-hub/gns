import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "./db/database.module";
import { NamesModule } from "./modules/names/names.module";
import { IndexerModule } from "./modules/indexer/indexer.module";
import { MetadataModule } from "./modules/metadata/metadata.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    NamesModule,
    MetadataModule,
    IndexerModule,
  ],
})
export class AppModule {}
