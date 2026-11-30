import { Router } from "express";
import { getUser } from "../auth.js";
import { readJson } from "../http.js";
import {
  isCollectionKey,
  loadAll,
  removeRecord,
  resetDemoData,
  saveSettings,
  upsertRecord,
} from "../store.js";

const router = Router();

/** GET /api/data: every collection plus the settings scoped to the signed-in user. */
router.get("/", async (req, res) => {
  const user = await getUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    return res.json(await loadAll(user.id));
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** POST /api/data/reset: deletes this user's data and restores the demo dataset. */
router.post("/reset", async (req, res) => {
  const user = await getUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    return res.json(await resetDemoData(user.id));
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** PUT /api/data/settings  body: the business settings, scoped to the signed-in user. */
router.put("/settings", async (req, res) => {
  const user = await getUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sign in required." });
  }
  const settings = readJson(req).value;
  if (!settings || typeof settings.id !== "string") {
    return res.status(400).json({ error: "Settings with a string id are required." });
  }
  try {
    await saveSettings(settings, user.id);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** Shared checks for the /:collection routes: signed in, and a known collection. */
async function guard(req, res) {
  const user = await getUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in required." });
    return null;
  }
  const { collection } = req.params;
  if (!isCollectionKey(collection)) {
    res.status(404).json({ error: "Unknown collection." });
    return null;
  }
  return { collection, userId: user.id };
}

/** PUT /api/data/:collection  body: the record. Inserts or replaces by id, scoped to this user. */
router.put("/:collection", async (req, res) => {
  const ctx = await guard(req, res);
  if (!ctx) return;
  const record = readJson(req).value;
  if (!record || typeof record.id !== "string" || record.id.length === 0) {
    return res.status(400).json({ error: "A record with a string id is required." });
  }
  try {
    await upsertRecord(ctx.collection, record, ctx.userId);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** DELETE /api/data/:collection?id=... */
router.delete("/:collection", async (req, res) => {
  const ctx = await guard(req, res);
  if (!ctx) return;
  const id = typeof req.query.id === "string" && req.query.id ? req.query.id : null;
  if (!id) return res.status(400).json({ error: "id is required." });
  try {
    await removeRecord(ctx.collection, id, ctx.userId);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
