import { initDb, clearAll, createRequest, createQuote, closeDb, usingMysql } from "./repository";

await initDb();
await clearAll();
const a = await createRequest({ title: "Deep cleaning for 2BHK flat", category: "Cleaning", budgetAed: 350, city: "Dubai", name: "Sara", email: "sara@example.com", phone: "+971500000001", details: "Weekend preferred" });
const b = await createRequest({ title: "Fix leaking kitchen tap", category: "Plumbing", budgetAed: 200, city: "Sharjah", name: "Omar", email: "omar@example.com", phone: "+971500000002", details: "" });
await createRequest({ title: "Paint one bedroom wall", category: "Painting", budgetAed: 500, city: "Abu Dhabi", name: "Maya", email: "maya@example.com", phone: "+971500000003", details: "" });
await createQuote(a.id, { providerName: "CleanPro", priceAed: 320, message: "Includes kitchen" });
await createQuote(a.id, { providerName: "Sparkle Co", priceAed: 300, message: "" });
await createQuote(b.id, { providerName: "FixIt", priceAed: 180, message: "Same day" });
console.log(`Seeded 3 requests, 3 quotes (${usingMysql ? "MySQL" : "SQLite"})`);
closeDb();
process.exit(0);
