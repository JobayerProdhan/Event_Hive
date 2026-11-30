import type { Request } from "express";
import { create_booking_repository } from "./booking.repository.js";

export const create_booking_service = async (
    event_id:number,
    attendee_id:number,
    tickets_booked:number
) => {
    return await create_booking_repository(event_id,attendee_id,tickets_booked);
}