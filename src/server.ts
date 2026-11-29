import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";

const start_server = async (): Promise<void> => {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected successfully from server.ts");

    app.listen(env.PORT, () => {
      console.log(`Server runnig on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to sart server: ", error);
    await pool.end();
    process.exit(1);
  }
};


start_server();