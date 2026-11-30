import type { Request } from "express";
import { cancel_booking_repository, create_booking_repository } from "./booking.repository.js";

export const create_booking_service = async (
    event_id:number,
    attendee_id:number,
    tickets_booked:number
) => {
    return await create_booking_repository(event_id,attendee_id,tickets_booked);
}

import { get_user_bookings_repository } from "./booking.repository.js";

export const get_user_bookings_service = async (
    attendee_id: number
) => {
    return await get_user_bookings_repository(attendee_id);
};


export const cancel_booking_service = async (
    booking_id: number,
    attendee_id: number
) => {
    return await cancel_booking_repository(
        booking_id,
        attendee_id
    );
};