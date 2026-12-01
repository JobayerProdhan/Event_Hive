
import type { Request, Response } from "express";

import {
  createEventService,
  delete_event_service,
  get_all_event_service,
  get_single_event_service,
  update_event_service,
} from "./event.service.js";

import {
  isValidEventDate,
  validate_price,
} from "../../utils/event.utils.js";

import type { UpdateEventInput } from "./event.repository.js";
import { AppError } from "./../../errors/app.error.js";
// Create Event
export const createEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = req.body;

  // Check required fields
  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError(400, "All fields are required");
  }

  // Check input types
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    typeof date !== "string" ||
    typeof location !== "string" ||
    typeof total_seats !== "number" ||
    typeof price !== "number"
  ) {
    throw new AppError(400, "Invalid input types");
  }

  // Check empty text fields
  if (
    !title.trim() ||
    !description.trim() ||
    !category.trim() ||
    !location.trim()
  ) {
    throw new AppError(400, "Text fields cannot be empty");
  }

  // Validate event date
  if (!isValidEventDate(date)) {
    throw new AppError(400, "Invalid event date");
  }

  // Validate total seats
  if (!Number.isSafeInteger(total_seats) || total_seats <= 0) {
    throw new AppError(400, "Total seats must be a positive integer");
  }

  // Validate price
  if (!validate_price(price)) {
    throw new AppError(400, "Price must be a non-negative number");
  }

  // Get organizer ID from JWT
  const organizer_id = req.user!.id;

  const event = await createEventService(
    {
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      date,
      location: location.trim(),
      total_seats,
      price,
    },
    organizer_id,
  );

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};


// Get All Events
export const get_all_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const search = req.query.search;

  // Validate search query
  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "Invalid search query");
  }

  const events = await get_all_event_service(search?.trim() || undefined);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};


// Get Single Event
export const get_single_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;

  // Validate event ID
  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event_id = Number(id);

  if (!Number.isSafeInteger(event_id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await get_single_event_service(event_id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};


// Update Event
export const update_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;

  // Validate event ID
  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event_id = Number(id);

  if (!Number.isSafeInteger(event_id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const body = req.body;

  // Check request body
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Invalid request body");
  }

  const allowed_fields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const provided_fields = Object.keys(body);

  if (provided_fields.length === 0) {
    throw new AppError(400, "At least one field is required");
  }

  // Reject fields that cannot be updated
  const invalid_fields = provided_fields.filter(
    (field) => !allowed_fields.includes(field),
  );

  if (invalid_fields.length > 0) {
    throw new AppError(400, "Invalid fields provided");
  }

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = body;

  // Validate text fields
  const text_fields = {
    title,
    description,
    category,
    location,
  };

  for (const [field, value] of Object.entries(text_fields)) {
    if (
      value !== undefined &&
      (typeof value !== "string" || !value.trim())
    ) {
      throw new AppError(400, `${field} must be a non-empty string`);
    }
  }

  // Validate date
  if (date !== undefined && !isValidEventDate(date)) {
    throw new AppError(400, "Invalid event date");
  }

  // Validate total seats
  if (
    total_seats !== undefined &&
    (
      typeof total_seats !== "number" ||
      !Number.isSafeInteger(total_seats) ||
      total_seats <= 0
    )
  ) {
    throw new AppError(400, "Total seats must be a positive integer");
  }

  // Validate price
  if (
    price !== undefined &&
    (typeof price !== "number" || !validate_price(price))
  ) {
    throw new AppError(400, "Price must be a non-negative number");
  }

  // Prepare fields for update
  const update_data: UpdateEventInput = {};

  if (title !== undefined) update_data.title = title.trim();
  if (description !== undefined) update_data.description = description.trim();
  if (category !== undefined) update_data.category = category.trim();
  if (date !== undefined) update_data.date = date;
  if (location !== undefined) update_data.location = location.trim();
  if (total_seats !== undefined) update_data.total_seats = total_seats;
  if (price !== undefined) update_data.price = price;

  const organizer_id = req.user!.id;

  try {
    const event = await update_event_service(
      event_id,
      organizer_id,
      update_data,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });

  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new AppError(404, "Event not found");

        case "FORBIDDEN":
          throw new AppError(403, "You are not allowed to update this event");

        case "NOT_ENOUGH_SEATS":
          throw new AppError(
            400,
            "Total seats cannot be less than tickets already sold",
          );
      }
    }

    throw error;
  }
};


// Delete Event
export const delete_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;

  // Validate event ID
  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event_id = Number(id);

  if (!Number.isSafeInteger(event_id)) {
    throw new AppError(400, "Invalid event ID");
  }

  const organizer_id = req.user!.id;

  try {
    await delete_event_service(event_id, organizer_id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });

  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new AppError(404, "Event not found");

        case "FORBIDDEN":
          throw new AppError(403, "You are not allowed to delete this event");

        case "EVENT_HAS_BOOKINGS":
          throw new AppError(
            400,
            "Cannot delete event with confirmed bookings",
          );
      }
    }

    throw error;
  }
};
