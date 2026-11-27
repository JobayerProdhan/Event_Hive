import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";


export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    // Token khoja 
    const auth_header = req.headers.authorization;

    if (!auth_header) {
      res.status(401).json({
        success: false,
        message: "Authntication token required",
      });
      return;
    }

    const token = auth_header.startsWith("Bearer")
      ? auth_header.slice(7)
      : auth_header;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
      });

      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: number;
      role: string;
    };

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
