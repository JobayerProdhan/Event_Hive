import type { Request, Response } from "express";
import {
  createEventService,
  delete_event_service,
  get_all_event_service,
  get_single_event_service,
  update_event_service,
} from "./event.service.js";
import { isValidEventDate, validate_price } from "../../utils/event.utils.js";
import type { UpdateEventInput } from "./event.repository.js";
import { join } from "node:path";

export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      total_seats === undefined ||
      price === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof date !== "string" ||
      typeof location !== "string" ||
      typeof total_seats !== "number" ||
      typeof price !== "number"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid input types",
      });
      return;
    }

    if (
      !title.trim() ||
      !description.trim() ||
      !category.trim() ||
      !location.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Text fields cannot be empty",
      });
      return;
    }

    if (Number.isNaN(Date.parse(date)) || !date.includes("T")) {
      res.status(400).json({
        success: false,
        message: "Invalid event  date",
      });
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      res.status(400).json({
        success: false,
        message: "Price must be valid non negative",
      });

      return;
    }

    // Get organizer id form jwt middleware

    const organaizerID = req.user!.id; // trus me req.user not null bro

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
      organaizerID,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    console.error("Create event error: ", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const get_all_event = async (req: Request, res: Response) => {
  try {
    const search = req.query.search;

    // validate search query
    if (search !== undefined && typeof search !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid search query",
      });
      return;
    }

    const clean_search = search?.trim();

    const events = await get_all_event_service(clean_search || undefined);

    res.status(200).json({
      success: true,
      message: "Events  retrieved successfully",
      data: events,
    });
  } catch (error) {
    console.error("Get all events error:  ", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const get_single_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id;

    //validate ID
    if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const event_id = Number(id);
    if (!Number.isSafeInteger(event_id)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const event = await get_single_event_service(event_id);

    if (!event) {
      res.status(400).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    console.error("Get single event error: ", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const update_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id;

    // 1. Validate event ID
    if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const eventId = Number(id);

    if (!Number.isSafeInteger(eventId)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    // 2. Validate request body
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
      return;
    }

    const allowedFields = [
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
      res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
      return;
    }

    // Reject unsupported fields
    const invalid_fields = provided_fields.filter(
      (field) => !allowedFields.includes(field),
    );

    if (invalid_fields.length > 0) {
      res.status(400).json({
        success: false,
        message: "Invalid fields provided",
      });
      return;
    }

    const { title, description, category, date, location, total_seats, price } =
      body;

    // 5. Validate text fields
    const text_fields = [title, description, category, location];
    for (const field of text_fields) {
      if (field !== undefined && (typeof field !== "string" || !field.trim())) {
        res.status(400).json({
          success: false,
          message: "Text fields must be non - empty stirng ",
        });
        return;
      }
    }

    // 6 validate date
    if (date !== undefined && !isValidEventDate(date)) {
      res.status(400).json({
        success: false,
        message: "Invalid event date",
      });
      return;
    }

    if (
      total_seats !== undefined &&
      (!Number.isInteger(total_seats) || total_seats <= 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Total seats must  be positive integer",
      });

      return;
    }

    // 7. validate price
    if (price !== undefined && !validate_price(price)) {
      res.status(400).json({
        success: false,
        message: "Price must be a non-negative number",
      });
      return;
    }

    const update_data: UpdateEventInput = {};

    if (title !== undefined) update_data.title = title.trim();
    if (description !== undefined) update_data.description = description.trim();
    if (category !== undefined) update_data.category = category.trim();
    if (date !== undefined) update_data.date = date;
    if (location !== undefined) update_data.location = location.trim();
    if (total_seats !== undefined) update_data.total_seats = total_seats;
    if (price !== undefined) update_data.price = price;

    const organizer_id = req.user!.id;

    const event = await update_event_service(
      eventId,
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
      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (error.message === "FORBIDDEN") {
        res.status(403).json({
          success: false,
          message: "You are not allowed to update this event",
        });
        return;
      }

      if (error.message === "NOT_ENOUGH_SEATS") {
        res.status(400).json({
          success: false,
          message: "Total seats cannot be less than tickets already sold",
        });
        return;
      }
    }

    console.error("Update event error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const delete_event = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // 1. Validate event ID
    const id = req.params.id;

    if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const eventId = Number(id);

    if (!Number.isSafeInteger(eventId)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    //2. Get organizer ID from JWT
    const organizer_id = req.user?.id;

    if (organizer_id === undefined) {
      res.status(401).json({
        success: false,
        message: "authentication required",
      });
      return;
    }

    // 3. Call service
    await delete_event_service(eventId, organizer_id);

    // 4. Success response
    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (error.message === "FORBIDDEN") {
        res.status(403).json({
          success: false,
          message: "You are not allowed to delete this event",
        });
        return;
      }

      if (error.message === "EVENT_HAS_BOOKINGS") {
        res.status(400).json({
          success: false,
          message: "Cannot delete event with confirmed bookings",
        });
        return;
      }
    }

    console.error("Delete event error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
