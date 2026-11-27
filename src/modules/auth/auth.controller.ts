import type { NextFunction, Request, Response } from "express";
import { login_service, signup_service } from "./auth.service.js";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Name email and password are required",
      });
      return;
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      (role !== undefined && typeof role !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid input types",
      });

      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: "Invalid email address",
      });

      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        messagea: "Password must be at least 8 character",
      });

      return;
    }

    const allowed_roles = ["attendee", "organizer"];

    if (role !== undefined && !allowed_roles.includes(role)) {
      res.status(400).json({
        success: false,
        message: "Role must be attendee or organizer",
      });
      return;
    }

    const user = await signup_service({
      name,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User registered  successfully",
      data: user,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password required",
      });

      return;
    }

    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid input types",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
      return;
    }

    const result = await login_service({
      email,
      password,
    });

    res.status(200).json({
      success: true,
      message: "Login  sucessful",
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
