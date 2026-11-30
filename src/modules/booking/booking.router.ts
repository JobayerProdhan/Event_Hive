import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { create_booking } from "./booking.controller.js";

const router = Router()

router.post("/",authenticate,create_booking);

export default router;