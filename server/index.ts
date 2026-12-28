import express from "express";
import cors from "cors";
import { initDb, listRequests, createRequest, requestExists, createQuote, stats, usingMysql } from "./repository";
import { validateRequest, validateQuote, CATEGORIES } from "./validation";
const app = express();
app.use(cors()); app.use(express.json());
app.get("/health", (_req, res) => res.json({ ok: true, database: usingMysql ? "mysql" : "sqlite" }));
app.get("/api/categories", (_req, res) => res.json({ categories: CATEGORIES }));
app.get("/api/requests", async (req, res) => {
  const category = typeof req.query.category === "string" && req.query.category !== "All" ? req.query.category : undefined;
  res.json({ requests: await listRequests(category) });
});
app.post("/api/requests", async (req, res) => {
  const { errors, value } = validateRequest(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  const created = await createRequest(value);
  res.status(201).json({ request: { ...created, quotes: [], quoteCount: 0 } });
});
app.post("/api/requests/:id/quotes", async (req, res) => {
  const id = Number(req.params.id);
  const { errors, value } = validateQuote(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  if (!(await requestExists(id))) return res.status(404).json({ error: "Request not found" });
  const quote = await createQuote(id, value);
  res.status(201).json({ quote });
});
app.get("/api/stats", async (_req, res) => res.json(await stats()));
const port = Number(process.env.PORT || 4000);
initDb().then(() => { if (process.env.NODE_ENV !== "test") app.listen(port, () => console.log(`API http://localhost:${port} (database: ${usingMysql ? "MySQL" : "SQLite"})`)); });
export default app;
