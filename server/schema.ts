import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
// Same table/column design maps directly to MySQL/PostgreSQL with
// Drizzle's mysql-core / pg-core (see README "Using MySQL").
export const quoteRequests = sqliteTable("quote_requests", {
  id: integer("id").primaryKey({autoIncrement:true}),
  title: text("title").notNull(),
  category: text("category").notNull(),
  budgetAed: integer("budget_aed").notNull(),
  city: text("city").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  details: text("details").notNull().default(""),
  createdAt: text("created_at").notNull().default("CURRENT_TIMESTAMP"),
});
export const quotes = sqliteTable("quotes", {
  id: integer("id").primaryKey({autoIncrement:true}),
  requestId: integer("request_id").notNull().references(()=>quoteRequests.id),
  providerName: text("provider_name").notNull(),
  priceAed: integer("price_aed").notNull(),
  message: text("message").notNull().default(""),
  createdAt: text("created_at").notNull().default("CURRENT_TIMESTAMP"),
});
