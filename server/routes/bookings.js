import { Router } from "express";
import { prepareBooking } from "../../src/lib/bookings/prepare.js";
import { buildSeed } from "../../src/lib/data/seed.js";
import { normalizePhone } from "../../src/lib/utils.js";
import { getUser } from "../auth.js";
import { isMongoConfigured } from "../config.js";
import { COLLECTIONS, getDb } from "../db.js";
import { readJson } from "../http.js";
import { fromDoc, toDoc } from "../mappers.js";

const router = Router();

/**
 * POST /api/bookings/prepare
 * The server-side gate the booking form calls before saving (the former Server
 * Action). Validates with the shared schema and computes total, balance and
 * payment status. Always answers 200 with { ok, ... } so the form can show field errors.
 */
router.post("/prepare", (req, res) => {
  const body = readJson(req);
  if (!body.ok || typeof body.value !== "object" || body.value === null) {
    return res.status(400).json({ error: "Request body must be JSON." });
  }
  const { values, mode } = body.value;
  return res.json(prepareBooking(values, mode));
});

/**
 * GET /api/bookings
 * MongoDB mode: returns the bookings collection (send the access token as
 * "Authorization: Bearer <token>").
 * Local mode: the server cannot read a browser's localStorage, so this returns
 * the bundled demo bookings and says so in the "source" field.
 */
router.get("/", async (req, res) => {
  if (!isMongoConfigured) {
    return res.json({ source: "demo", bookings: buildSeed().bookings });
  }
  if (!(await getUser(req))) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    const db = await getDb();
    const docs = await db.collection(COLLECTIONS.bookings).find({}).sort({ eventDate: 1 }).toArray();
    return res.json({ source: "mongodb", bookings: docs.map(fromDoc) });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/**
 * POST /api/bookings
 * Validates a booking with the same schema and pricing rules as the app.
 * MongoDB mode: links or creates the customer, then inserts the booking.
 * Local mode: returns the validated booking with "persisted: false".
 */
router.post("/", async (req, res) => {
  const body = readJson(req);
  if (!body.ok) {
    return res.status(400).json({ error: "Request body must be JSON." });
  }

  const result = prepareBooking(body.value, "create");
  if (!result.ok) {
    return res.status(400).json({ error: result.message, fieldErrors: result.fieldErrors });
  }
  const draft = result.data;

  if (!isMongoConfigured) {
    return res.json({
      persisted: false,
      note: "Local mode stores data in the browser. Set VITE_DATA_MODE=mongodb to save through this API.",
      booking: draft,
    });
  }

  if (!(await getUser(req))) {
    return res.status(401).json({ error: "Sign in required." });
  }

  try {
    const db = await getDb();
    const now = new Date().toISOString();

    // Associate the booking with an existing customer by phone, or create one.
    const customers = await db
      .collection(COLLECTIONS.customers)
      .find({}, { projection: { phone: 1 } })
      .toArray();
    let customerId = customers.find(
      (c) => normalizePhone(c.phone) === normalizePhone(draft.customerPhone),
    )?._id;

    if (!customerId) {
      customerId = crypto.randomUUID();
      await db.collection(COLLECTIONS.customers).insertOne({
        _id: customerId,
        name: draft.customerName,
        phone: draft.customerPhone,
        email: draft.customerEmail,
        address: "",
        notes: "",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      });
    }

    const { customerName, customerPhone, customerEmail, menuId, ...event } = draft;
    void customerName;
    void customerPhone;
    void customerEmail;
    const booking = {
      ...event,
      id: crypto.randomUUID(),
      customerId,
      menuId: menuId || null,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };
    await db.collection(COLLECTIONS.bookings).insertOne(toDoc(booking));
    return res.status(201).json({ persisted: true, booking });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
