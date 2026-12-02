
import { Pool } from "pg";
import { env } from "./env.js";

if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

const isLocalDatabase = env.DATABASE_URL.includes("localhost");

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: isLocalDatabase
    ? false
    : { rejectUnauthorized: false },
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});
