import type { Request, Response } from "express";
import { login_service, signup_service } from "./auth.service.js";
import { AppError } from "./../../errors/app.error.js"

export const signup = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { name, email, password, role } = req.body;

  // 1. Required fields validation
  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required", [
      {
        field: "body",
        message: "Name, email and password are required",
      },
    ]);
  }

  // 2. Input type validation
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    (role !== undefined && typeof role !== "string")
  ) {
    throw new AppError(400, "Invalid input types", [
      {
        field: "body",
        message: "Invalid input types",
      },
    ]);
  }

  // 3. Name validation
  if (!name.trim()) {
    throw new AppError(400, "Invalid name", [
      {
        field: "name",
        message: "Name cannot be empty",
      },
    ]);
  }

  // 4. Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    throw new AppError(400, "Invalid email address", [
      {
        field: "email",
        message: "Please provide a valid email address",
      },
    ]);
  }

  // 5. Password validation
  if (password.length < 8) {
    throw new AppError(400, "Invalid password", [
      {
        field: "password",
        message: "Password must be at least 8 characters",
      },
    ]);
  }

  // 6. Role validation
  const allowed_roles = ["attendee", "organizer"];

  if (role !== undefined && !allowed_roles.includes(role)) {
    throw new AppError(400, "Invalid role", [
      {
        field: "role",
        message: "Role must be attendee or organizer",
      },
    ]);
  }

  // 7. Signup service
  try {
    const user = await signup_service({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      throw new AppError(409, "Email already exists");
    }

    throw error;
  }
};


export const login = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { email, password } = req.body;

  // 1. Required fields validation
  if (!email || !password) {
    throw new AppError(400, "Email and password are required", [
      {
        field: "body",
        message: "Email and password are required",
      },
    ]);
  }

  // 2. Input type validation
  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "Invalid input types", [
      {
        field: "body",
        message: "Email and password must be strings",
      },
    ]);
  }

  // 3. Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    throw new AppError(400, "Invalid email address", [
      {
        field: "email",
        message: "Please provide a valid email address",
      },
    ]);
  }

  try {
    const result = await login_service({
      email: email.trim(),
      password,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "INVALID_CREDENTIALS"
    ) {
      throw new AppError(401, "Invalid email or password");
    }

    throw error;
  }
};
