import dotenv from "dotenv";

// One set of variables for both halves of the project. .env.local wins over .env.
dotenv.config({ path: [".env.local", ".env"], quiet: true });

/**
 * Same switch the browser reads (VITE_DATA_MODE), so the front end and the API
 * always agree on whether MongoDB mode is on.
 */
export const isMongoConfigured = process.env.VITE_DATA_MODE === "mongodb";
