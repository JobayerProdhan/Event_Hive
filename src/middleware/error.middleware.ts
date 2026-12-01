import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app.error.js";
import { join } from "node:path";

export const error_handle = (
    error:unknown,
    req:Request,
    res:Response,
    next:NextFunction
):void => {
    if(error instanceof AppError){
        res.status(error.stutusCode).json({
            success:false,
            message:error.message,
            ...(error.errors && {
                errors:error.errors
            })
        })

        return;
    }

    console.error("Unexpected Error:",error);

    res.status(500).json({
        success:false,
        message:"Internal server error"
    })
}