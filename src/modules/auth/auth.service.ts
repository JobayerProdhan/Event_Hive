import { resourceLimits } from "node:worker_threads";
import { pool } from "../../config/db.js";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";

interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

interface loginInput {
  email: string;
  password: string;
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

export const login_service = async (input: loginInput) => {
  const { email, password } = input;
  const clean_email = email.trim().toLowerCase();

  // 1. Find user by email
  const result = await pool.query(
    `SELECT id, name, email, password, role
         FROM users
         WHERE email = $1`,
    [clean_email],
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const is_password_matched = await bcrypt.compare(password, user.password);

  if (!is_password_matched) {
    throw new Error("INVALID_CREDENTIALS");
  }

  //=======================================//
  //===== GENERATE JWT TOKEN ==============//
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    },
  );

  // ======= DONE

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
