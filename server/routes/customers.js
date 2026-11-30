import { Router } from "express";
import { buildSeed } from "../../src/lib/data/seed.js";
import { fieldErrorsFrom } from "../../src/lib/validations/common.js";
import { customerSchema } from "../../src/lib/validations/customer.js";
import { getUser } from "../auth.js";
import { isMongoConfigured } from "../config.js";
import { COLLECTIONS, getDb } from "../db.js";
import { readJson } from "../http.js";
import { fromDoc, toDoc } from "../mappers.js";

const router = Router();

/** GET /api/customers: see /api/bookings for how the two data modes behave. */
router.get("/", async (req, res) => {
  if (!isMongoConfigured) {
    return res.json({ source: "demo", customers: buildSeed().customers });
  }
  if (!(await getUser(req))) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    const db = await getDb();
    const docs = await db.collection(COLLECTIONS.customers).find({}).sort({ name: 1 }).toArray();
    return res.json({ source: "mongodb", customers: docs.map(fromDoc) });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** POST /api/customers: validates and (in MongoDB mode) creates a customer. */
router.post("/", async (req, res) => {
  const body = readJson(req);
  if (!body.ok) {
    return res.status(400).json({ error: "Request body must be JSON." });
  }

  const parsed = customerSchema.safeParse(body.value);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: "Invalid customer details.", fieldErrors: fieldErrorsFrom(parsed.error) });
  }

  if (!isMongoConfigured) {
    return res.json({
      persisted: false,
      note: "Local mode stores data in the browser. Set VITE_DATA_MODE=mongodb to save through this API.",
      customer: parsed.data,
    });
  }

  if (!(await getUser(req))) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    const customer = {
      ...parsed.data,
      id: crypto.randomUUID(),
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };
    await db.collection(COLLECTIONS.customers).insertOne(toDoc(customer));
    return res.status(201).json({ persisted: true, customer });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
