import type { Request, Response } from "express";
import { createEventService, get_all_event_service, get_single_event_service } from "./event.service.js";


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


export const get_all_event = async (
  req: Request,
  res: Response
) => {
  try {
    const search = req.query.search;

    // validate search query 
    if (search !== undefined && typeof search !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid search query'
      });
      return;
    }

    const clean_search = search?.trim();

    const events = await get_all_event_service(
      clean_search || undefined
    )

    res.status(200).json({
      success: true,
      message: 'Events  retrieved successfully',
      data: events
    });
  } catch (error) {
    console.error('Get all events error:  ', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}

export const get_single_event = async (
  req: Request,
  res: Response
)  : Promise <void> => {
  try {
    const id = req.params.id;

    //validate ID 
    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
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
        message: 'Invalid event ID'
      })
      return;
    }

    const event = await get_single_event_service(event_id);

    if (!event) {
      res.status(400).json({
        success: false,
        message: 'Event not found'
      })
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Event retrieved successfully',
      data: event
    })

  } catch (error) {
    console.error('Get single event error: ', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
};
