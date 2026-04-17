import { pgTable, text, bigint, timestamp, boolean } from "drizzle-orm/pg-core";

export const names = pgTable("names", {
  name: text("name").primaryKey(),
  owner: text("owner").notNull(),
  metadataUri: text("metadata_uri").notNull(),
  registeredAt: timestamp("registered_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const reverseLookups = pgTable("reverse_lookups", {
  owner: text("owner").primaryKey(),
  primaryName: text("primary_name").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const nameEvents = pgTable("name_events", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  eventType: text("event_type").notNull(), // registered | transferred | released | metadata_updated
  name: text("name").notNull(),
  actor: text("actor").notNull(),
  signature: text("signature").notNull(),
  slot: bigint("slot", { mode: "number" }).notNull(),
  processed: boolean("processed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
