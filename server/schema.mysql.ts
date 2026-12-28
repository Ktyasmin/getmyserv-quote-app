import { mysqlTable, int, varchar, text } from "drizzle-orm/mysql-core";

// MySQL schema (the database asked for in the task). Same tables/columns
// as the SQLite fallback in schema.ts, so the API behaves identically.
export const quoteRequestsMysql = mysqlTable("quote_requests", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  budgetAed: int("budget_aed").notNull(),
  city: varchar("city", { length: 128 }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  details: text("details").notNull().default(""),
  createdAt: varchar("created_at", { length: 32 }).notNull().default(""),
});

export const quotesMysql = mysqlTable("quotes", {
  id: int("id").primaryKey().autoincrement(),
  requestId: int("request_id").notNull().references(() => quoteRequestsMysql.id),
  providerName: varchar("provider_name", { length: 128 }).notNull(),
  priceAed: int("price_aed").notNull(),
  message: text("message").notNull().default(""),
  createdAt: varchar("created_at", { length: 32 }).notNull().default(""),
});
