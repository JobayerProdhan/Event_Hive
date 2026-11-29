import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/role.middleware.js";
import { createEvent, get_all_event, get_single_event } from "./event.controller.js";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize('organizer'),
    createEvent
);

router.get(
    "/",
    get_all_event
)

router.get("/:id",get_single_event)

export default router;