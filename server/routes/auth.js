import { Router } from "express";
import { z } from "zod";
import { emailAddress } from "../../src/lib/validations/common.js";
import { checkPassword, getUser, hashPassword, signToken } from "../auth.js";
import { isMongoConfigured } from "../config.js";
import { USERS_COLLECTION, getDb } from "../db.js";
import { readJson } from "../http.js";

const router = Router();

const loginSchema = z.object({ email: z.string().trim().min(1), password: z.string().min(1) });

const registerSchema = z.object({
  email: emailAddress,
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const patchSchema = z.object({
  fullName: z.string().max(80).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, "New password must be at least 6 characters").optional(),
});

/** POST /api/auth/login: checks the password hash and returns an access token. */
router.post("/login", async (req, res) => {
  if (!isMongoConfigured) {
    return res.status(400).json({ error: "Sign-in is only available in MongoDB mode." });
  }
  const parsed = loginSchema.safeParse(readJson(req).value);
  if (!parsed.success) {
    return res.status(400).json({ error: "Enter your email and password." });
  }
  try {
    const db = await getDb();
    // email is validated as a plain string, so operator objects cannot be injected.
    const user = await db
      .collection(USERS_COLLECTION)
      .findOne({ email: parsed.data.email.toLowerCase() });
    if (!user || !(await checkPassword(parsed.data.password, user.passwordHash))) {
      return res.status(401).json({ error: "Wrong email or password." });
    }
    return res.json({ token: await signToken(user), email: user.email });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** POST /api/auth/register: creates a users document and returns an access token. */
router.post("/register", async (req, res) => {
  if (!isMongoConfigured) {
    return res.status(400).json({ error: "Sign-in is only available in MongoDB mode." });
  }
  const parsed = registerSchema.safeParse(readJson(req).value);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const email = parsed.data.email.toLowerCase();
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    const user = {
      _id: crypto.randomUUID(),
      email,
      passwordHash: await hashPassword(parsed.data.password),
      fullName: "",
      role: "manager",
      createdAt: now,
      updatedAt: now,
    };
    await db.collection(USERS_COLLECTION).insertOne(user);
    return res.status(201).json({ token: await signToken(user), email });
  } catch (e) {
    if (e?.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return res.status(500).json({ error: e.message });
  }
});

/** GET /api/auth/profile: returns the signed-in user's public fields. */
router.get("/profile", async (req, res) => {
  if (!isMongoConfigured) {
    return res.status(400).json({ error: "MongoDB mode only." });
  }
  const user = await getUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sign in required." });
  }
  try {
    const db = await getDb();
    const doc = await db.collection(USERS_COLLECTION).findOne({ _id: user.id });
    if (!doc) return res.status(404).json({ error: "User not found." });
    return res.json({
      id: doc._id,
      email: doc.email,
      fullName: doc.fullName ?? "",
      role: doc.role,
      createdAt: doc.createdAt,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/** PATCH /api/auth/profile: update fullName and/or password. */
router.patch("/profile", async (req, res) => {
  if (!isMongoConfigured) {
    return res.status(400).json({ error: "MongoDB mode only." });
  }
  const user = await getUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sign in required." });
  }
  const parsed = patchSchema.safeParse(readJson(req).value);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { fullName, currentPassword, newPassword } = parsed.data;

  try {
    const db = await getDb();
    const doc = await db.collection(USERS_COLLECTION).findOne({ _id: user.id });
    if (!doc) return res.status(404).json({ error: "User not found." });

    const updates = { updatedAt: new Date().toISOString() };

    if (fullName !== undefined) {
      updates.fullName = fullName.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: "Enter your current password to set a new one." });
      }
      const ok = await checkPassword(currentPassword, doc.passwordHash);
      if (!ok) {
        return res.status(400).json({ error: "Current password is incorrect." });
      }
      updates.passwordHash = await hashPassword(newPassword);
    }

    await db.collection(USERS_COLLECTION).updateOne({ _id: user.id }, { $set: updates });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
