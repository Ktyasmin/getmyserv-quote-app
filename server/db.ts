import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
export const client = createClient({ url: process.env.DATABASE_URL || "file:./dev.db" });
export const db = drizzle(client, { schema });
export async function initDb(){
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS quote_requests(
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, category TEXT NOT NULL,
      budget_aed INTEGER NOT NULL, city TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
      phone TEXT NOT NULL, details TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS quotes(
      id INTEGER PRIMARY KEY AUTOINCREMENT, request_id INTEGER NOT NULL REFERENCES quote_requests(id),
      provider_name TEXT NOT NULL, price_aed INTEGER NOT NULL, message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  `);
}
