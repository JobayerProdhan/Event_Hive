import type { Request, Response } from "express";
import {
  cancel_booking_service,
  create_booking_service,
  get_user_bookings_service,
} from "./booking.service.js";

export const create_booking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { event_id, tickets_booked } = req.body;

    if (!Number.isSafeInteger(event_id) || event_id <= 0) {
      res.status(400).json({
        success: false,
        message: "Event ID must be a positive integer",
      });
      return;
    }

    if (!Number.isSafeInteger(tickets_booked) || tickets_booked <= 0) {
      res.status(400).json({
        success: false,
        message: "Tickets booked must be a positive integer",
      });
      return;
    }

    // 2. Get attendee ID from JWT
    const attendee_id = req.user?.id;

    if (attendee_id === undefined) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // 3. Call service
    const booking = await create_booking_service(
      event_id,
      attendee_id,
      tickets_booked,
    );

    // 4. Success response
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (error.message === "OWN_EVENT_BOOKING") {
        res.status(403).json({
          success: false,
          message: "Organizers cannot book their own events",
        });
        return;
      }

      if (error.message === "EVENT_ALREADY_PASSED") {
        res.status(400).json({
          success: false,
          message: "Event has already passed",
        });
        return;
      }

      if (error.message === "INSUFFICIENT_SEATS") {
        res.status(400).json({
          success: false,
          message: "Not enough available seats",
        });
        return;
      }
    }

    console.error("Create booking error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const get_user_bookings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // 1. Get authenticated user ID
    const attendee_id = req.user?.id;

    if (attendee_id === undefined) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // 2. Get user's bookings
    const bookings = await get_user_bookings_service(attendee_id);

    // 3. Send response
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    console.error("Get user bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const cancel_booking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    
    const booking_id = Number(req.params.id);

    if (!Number.isSafeInteger(booking_id) || booking_id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    // 2. Get authenticated user ID
    const attendee_id = req.user?.id;

    if (attendee_id === undefined) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // 3. Cancel booking
    const booking = await cancel_booking_service(booking_id, attendee_id);

    // 4. Send success response
    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BOOKING_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Booking not found",
        });
        return;
      }

      if (error.message === "FORBIDDEN") {
        res.status(403).json({
          success: false,
          message: "You are not allowed to cancel this booking",
        });
        return;
      }

      if (error.message === "BOOKING_ALREADY_CANCELLED") {
        res.status(409).json({
          success: false,
          message: "Booking is already cancelled",
        });
        return;
      }

      if (error.message === "EVENT_ALREADY_STARTED") {
        res.status(400).json({
          success: false,
          message: "Cannot cancel booking after the event has started",
        });
        return;
      }

      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }
    }

    console.error("Cancel booking error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
