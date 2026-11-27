import { resourceLimits } from "node:worker_threads";
import { pool } from "../../config/db.js";
import bcrypt from "bcrypt";

interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

export const signup_service = async (input: SignupInput) => {
  const { name, email, password, role = "attendee" } = input;

  const clean_name = name.trim();
  const clean_email = email.trim().toLowerCase();

  // Check existing email
  const existing_user = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [clean_email],
  );

  if (existing_user.rows.length > 0) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Hashed password
  const hashed_password = await bcrypt.hash(password, 10);

  // Insert user
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
    [clean_name, clean_email, hashed_password, role],
  );

  return result.rows[0];
};
