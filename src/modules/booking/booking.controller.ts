import type { Request, Response } from "express";

import {
  cancel_booking_service,
  create_booking_service,
  get_user_bookings_service,
} from "./booking.service.js";

import { AppError } from "./../../errors/app.error.js";
// ========================================
// CREATE BOOKING: let's start first part in this module 
// ========================================

export const create_booking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { event_id, tickets_booked } = req.body;

  // 1. Validate event_id
  if (!Number.isSafeInteger(event_id) || event_id <= 0) {
    throw new AppError(400, "Invalid event ID", [
      {
        field: "event_id",
        message: "Event ID must be a positive integer",
      },
    ]);
  }

  // 2. Validate tickets_booked
  if (!Number.isSafeInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError(400, "Invalid tickets booked", [
      {
        field: "tickets_booked",
        message: "Tickets booked must be a positive integer",
      },
    ]);
  }

  // 3. Get attendee ID from JWT
  const attendee_id = req.user?.id;

  if (attendee_id === undefined) {
    throw new AppError(401, "Authentication required");
  }

  // 4. Call service
  try {
    const booking = await create_booking_service(
      event_id,
      attendee_id,
      tickets_booked,
    );

    // 5. Success response
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "EVENT_NOT_FOUND") {
        throw new AppError(404, "Event not found");
      }

      if (error.message === "OWN_EVENT_BOOKING") {
        throw new AppError(403, "Organizers cannot book their own events");
      }

      if (error.message === "EVENT_ALREADY_PASSED") {
        throw new AppError(400, "Event has already passed");
      }

      if (error.message === "INSUFFICIENT_SEATS") {
        throw new AppError(400, "Not enough available seats");
      }
    }

    throw error;
  }
};

// ========================================
// GET USER BOOKINGS this is second part of this module 
// ========================================

export const get_user_bookings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Get authenticated user ID
  const attendee_id = req.user?.id;

  if (attendee_id === undefined) {
    throw new AppError(401, "Authentication required");
  }

  // 2. Get user's bookings
  const bookings = await get_user_bookings_service(attendee_id);

  // 3. Send response
  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

// ========================================
// CANCEL BOOKING last part 
// ========================================

export const cancel_booking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate booking ID
  const booking_id = Number(req.params.id);

  if (!Number.isSafeInteger(booking_id) || booking_id <= 0) {
    throw new AppError(400, "Invalid booking ID", [
      {
        field: "id",
        message: "Booking ID must be a positive integer",
      },
    ]);
  }

  // 2. Get authenticated user ID
  const attendee_id = req.user?.id;

  if (attendee_id === undefined) {
    throw new AppError(401, "Authentication required");
  }

  // 3. Call service
  try {
    const booking = await cancel_booking_service(booking_id, attendee_id);

    // 4. Send success response
    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "BOOKING_NOT_FOUND") {
        throw new AppError(404, "Booking not found");
      }

      if (error.message === "FORBIDDEN") {
        throw new AppError(403, "You are not allowed to cancel this booking");
      }

      if (error.message === "BOOKING_ALREADY_CANCELLED") {
        throw new AppError(409, "Booking is already cancelled");
      }

      if (error.message === "EVENT_ALREADY_STARTED") {
        throw new AppError(
          400,
          "Cannot cancel booking after the event has started",
        );
      }

      if (error.message === "EVENT_NOT_FOUND") {
        throw new AppError(404, "Event not found");
      }
    }

    throw error;
  }
};
