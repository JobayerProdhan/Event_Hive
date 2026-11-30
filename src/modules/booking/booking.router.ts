import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { cancel_booking, create_booking, get_user_bookings } from "./booking.controller.js";

const router = Router()

router.post("/",authenticate,create_booking);
router.get("/",authenticate,get_user_bookings);
router.patch("/:id/cancel",authenticate,cancel_booking)

export default router;