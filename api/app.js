const express = require("express");

function createApp(db) {
  const app = express();
  app.use(express.json());

  app.get("/healthz", (_req, res) => res.json({ ok: true }));
  app.get("/readyz", async (_req, res) => {
    try {
      await db.query("SELECT 1");
      res.json({ ready: true });
    } catch {
      res.status(503).json({ ready: false });
    }
  });
  app.get("/api/items", async (_req, res, next) => {
    try {
      const { rows } = await db.query("SELECT id, name FROM items ORDER BY id");
      res.json(rows);
    } catch (e) {
      next(e);
    }
  });
  app.post("/api/items", async (req, res, next) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name || name.length > 100) return res.status(400).json({ error: "name must be 1-100 characters" });
    try {
      const { rows } = await db.query("INSERT INTO items(name) VALUES($1) RETURNING id, name", [name]);
      res.status(201).json(rows[0]);
    } catch (e) {
      next(e);
    }
  });
  app.use((err, _req, res, _next) => res.status(500).json({ error: "internal error" }));
  return app;
}

module.exports = { createApp };
