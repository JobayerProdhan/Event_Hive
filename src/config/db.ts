import { Pool } from "pg";
import { env } from "./env.js";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_URL.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

// Check database connection
pool.on("connect", () => {
  console.log("Database connected successfully!");
});

// Handle database error
pool.on("error", (error) => {
  console.error("Uexpected database error: ", error);
  process.exit(1);
});
