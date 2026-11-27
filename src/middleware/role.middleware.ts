import type { NextFunction, Request, Response } from "express";




export function authorize(...roles: string[]) {
    return function (
        req: Request,
        res: Response,
        next: NextFunction
    ): void {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: "Unauthorized",
                });
                return;
            }

            if (!roles.includes(req.user.role)) {
                res.status(403).json({
                    success: false,
                    message: "Forbidden: Insufficient permission",
                });
                return;
            }

            next();

        } catch (error) {
            next(error);
        }
    };
}