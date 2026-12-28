import { desc, eq, sql } from "drizzle-orm";
import { db as sqliteDb, initDb as initSqlite, client } from "./db";
import { quoteRequests, quotes } from "./schema";
import { quoteRequestsMysql, quotesMysql } from "./schema.mysql";

// One small repository interface, two implementations:
// - MySQL (drizzle-orm/mysql2) when DATABASE_URL starts with mysql://
//   This is the database the task asked for; see docker-compose.yml.
// - SQLite/libSQL fallback for a zero-setup local demo.
// The Express API only talks to this interface, so routes never change.

export type NewRequest = {
  title: string; category: string; budgetAed: number; city: string;
  name: string; email: string; phone: string; details: string;
};
export type NewQuote = { providerName: string; priceAed: number; message: string };

const now = () => new Date().toISOString();
const url = process.env.DATABASE_URL || "";
export const usingMysql = url.startsWith("mysql://") || url.startsWith("mysql2://");

// MySQL connection is created lazily so the SQLite demo needs no server.
let mysqlDbPromise: Promise<any> | null = null;
async function mysqlDb() {
  if (!mysqlDbPromise) {
    mysqlDbPromise = (async () => {
      const mysql = await import("mysql2/promise");
      const { drizzle } = await import("drizzle-orm/mysql2");
      const pool = mysql.createPool(url);
      await pool.query(`CREATE TABLE IF NOT EXISTS quote_requests(
        id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(255) NOT NULL,
        category VARCHAR(64) NOT NULL, budget_aed INT NOT NULL,
        city VARCHAR(128) NOT NULL, name VARCHAR(128) NOT NULL,
        email VARCHAR(255) NOT NULL, phone VARCHAR(32) NOT NULL,
        details TEXT NOT NULL, created_at VARCHAR(32) NOT NULL DEFAULT '')`);
      await pool.query(`CREATE TABLE IF NOT EXISTS quotes(
        id INT AUTO_INCREMENT PRIMARY KEY,
        request_id INT NOT NULL, provider_name VARCHAR(128) NOT NULL,
        price_aed INT NOT NULL, message TEXT NOT NULL,
        created_at VARCHAR(32) NOT NULL DEFAULT '',
        FOREIGN KEY (request_id) REFERENCES quote_requests(id))`);
      return drizzle(pool, { schema: { quoteRequestsMysql, quotesMysql }, mode: "default" });
    })();
  }
  return mysqlDbPromise;
}

export async function initDb() {
  if (usingMysql) await mysqlDb();
  else await initSqlite();
}

export async function listRequests(category?: string) {
  if (usingMysql) {
    const db = await mysqlDb();
    const rows = await db.select().from(quoteRequestsMysql)
      .where(category ? eq(quoteRequestsMysql.category, category) : undefined)
      .orderBy(desc(quoteRequestsMysql.id));
    const allQuotes = await db.select().from(quotesMysql).orderBy(quotesMysql.priceAed);
    return rows.map((r: any) => {
      const qs = allQuotes.filter((q: any) => q.requestId === r.id);
      return { ...r, quotes: qs, quoteCount: qs.length };
    });
  }
  const rows = await sqliteDb.select().from(quoteRequests)
    .where(category ? eq(quoteRequests.category, category) : undefined)
    .orderBy(desc(quoteRequests.id));
  const allQuotes = await sqliteDb.select().from(quotes).orderBy(quotes.priceAed);
  return rows.map((r) => {
    const qs = allQuotes.filter((q) => q.requestId === r.id);
    return { ...r, quotes: qs, quoteCount: qs.length };
  });
}

export async function createRequest(value: NewRequest) {
  if (usingMysql) {
    const db = await mysqlDb();
    const [result] = await db.insert(quoteRequestsMysql).values({ ...value, createdAt: now() });
    const [created] = await db.select().from(quoteRequestsMysql)
      .where(eq(quoteRequestsMysql.id, result.insertId));
    return created;
  }
  const [created] = await sqliteDb.insert(quoteRequests)
    .values({ ...value, createdAt: now() }).returning();
  return created;
}

export async function requestExists(id: number) {
  if (usingMysql) {
    const db = await mysqlDb();
    const rows = await db.select().from(quoteRequestsMysql).where(eq(quoteRequestsMysql.id, id));
    return rows.length > 0;
  }
  const rows = await sqliteDb.select().from(quoteRequests).where(eq(quoteRequests.id, id));
  return rows.length > 0;
}

export async function createQuote(requestId: number, value: NewQuote) {
  if (usingMysql) {
    const db = await mysqlDb();
    const [result] = await db.insert(quotesMysql)
      .values({ ...value, requestId, createdAt: now() });
    const [created] = await db.select().from(quotesMysql)
      .where(eq(quotesMysql.id, result.insertId));
    return created;
  }
  const [created] = await sqliteDb.insert(quotes)
    .values({ ...value, requestId, createdAt: now() }).returning();
  return created;
}

export async function stats() {
  if (usingMysql) {
    const db = await mysqlDb();
    const byCategory = await db.select({ category: quoteRequestsMysql.category, count: sql<number>`count(*)` })
      .from(quoteRequestsMysql).groupBy(quoteRequestsMysql.category);
    const [rq] = await db.select({ count: sql<number>`count(*)` }).from(quoteRequestsMysql);
    const [qq] = await db.select({ count: sql<number>`count(*)` }).from(quotesMysql);
    return { totalRequests: Number(rq.count), totalQuotes: Number(qq.count), byCategory };
  }
  const byCategory = await sqliteDb.select({ category: quoteRequests.category, count: sql<number>`count(*)` })
    .from(quoteRequests).groupBy(quoteRequests.category);
  const [rq] = await sqliteDb.select({ count: sql<number>`count(*)` }).from(quoteRequests);
  const [qq] = await sqliteDb.select({ count: sql<number>`count(*)` }).from(quotes);
  return { totalRequests: Number(rq.count), totalQuotes: Number(qq.count), byCategory };
}

export async function clearAll() {
  if (usingMysql) {
    const db = await mysqlDb();
    await db.delete(quotesMysql);
    await db.delete(quoteRequestsMysql);
    return;
  }
  await sqliteDb.delete(quotes);
  await sqliteDb.delete(quoteRequests);
}

export function closeDb() {
  if (!usingMysql) client.close();
}
