import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/role.middleware.js";
import { createEvent } from "./event.controller.js";
import express from 'express';

const router = Router();

router.post(
    "/",
    authenticate,
    authorize('organizer'),
    createEvent
);

export default router;