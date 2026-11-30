import type { Request, Response } from "express";
import { pool } from "../../config/db.js";
import { get_all_event_service } from "./event.service.js";

interface createEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export const createEventRepository = async (
  input: createEventData,
  organaizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    input;

  const result = await pool.query(
    `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
            VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organaizerId,
    ],
  );
  return result.rows[0];
};

export const get_all_event_repository = async (search?: string) => {
  let query = `
    SELECT * 
    FROM events`;

  const values: string[] = [];

  if (search) {
    query += `
        WHERE title ILIKE $1
        OR description ILIKE $1`;

    values.push(`%${search}%`);
  }
  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

export const get_single_event_repository = async (id: number) => {
  const query = `
        SELECT
            e.*,
            u.id AS organizer_user_id,
            u.name AS organizer_name,
            u.email AS organizer_email
        FROM events e
        INNER JOIN users u
            ON e.organizer_id = u.id
        WHERE e.id = $1
        `;

  const rusult = await pool.query(query, [id]);

  const event = rusult.rows[0];

  if (!event) {
    return null;
  }

  // separate organaizer information event information

  const {
    organaizer_user_id,
    organaizer_name,
    organaizer_email,
    ...event_data
  } = event;

  return {
    ...event_data,
    organaizer: {
      id: organaizer_user_id,
      name: organaizer_name,
      email: organaizer_email,
    },
  };
};

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export const update_event_repository = async (
  id: number,
  organizer_id: number,
  input: UpdateEventInput,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find and lock the event
    const event_result = await client.query(
      `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
      [id],
    );

    const event = event_result.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    // 2. Check event ownership
    if (event.organizer_id !== organizer_id) {
      throw new Error("FORBIDDEN");
    }

    // 3. Allowed database columns
    const allowedColumn: Record<string, string> = {
      title: "title",
      description: "description",
      category: "category",
      date: "date",
      location: "location",
      total_seats: "total_seats",
      price: "price",
    };

    // 4. Build UPDATE query dynamically
    const values: unknown[] = [];
    const setClauses: string[] = [];

    for (const [key, value] of Object.entries(input)) {
      const column = allowedColumn[key];

      if (!column) continue;

      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }

    // 5. Recalculate available seats
    if (input.total_seats !== undefined) {
      const booking_result = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                 FROM bookings
                 WHERE event_id = $1
                 AND status = 'confirmed'`,
        [id],
      );

      const sold = Number(booking_result.rows[0].sold);
      const available_seats = input.total_seats - sold;

      if (available_seats < 0) {
        throw new Error("NOT_ENOUGH_SEATS");
      }

      values.push(available_seats);

      setClauses.push(`available_seats = $${values.length}`);
    }

    // 6. Update timestamp
    setClauses.push("updated_at = CURRENT_TIMESTAMP");

    // 7. Execute UPDATE
    values.push(id);

    const updateQuery = `
            UPDATE events
            SET ${setClauses.join(", ")}
            WHERE id = $${values.length}
            RETURNING *
        `;

    const result = await client.query(updateQuery, values);

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const delete_event_repository = async (
    id:number,
    organizer_id:number
) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Find and lock the event 
        const event_result = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
             [id]
        );

        const event = event_result.rows[0];

        if(!event){
            throw new Error("EVENT_NOT_FOUND");
        }

        //2. Check event ownership 
        if (event.organizer_id !== organizer_id) {
            throw new Error("FORBIDDEN");
        }

        // 3. check confirmed booking 
        const booking_result = await client.query(
            `SELECT EXISTS (
                SELECT 1
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'
            ) AS has_confirmed_bookings`,
            [id]
        );

        if(booking_result.rows[0].has_confirmed_booking){
            throw new Error('EVENT_HAS_BOOKINGS');
        }

        // 4. Delete event 

        await client.query(
          `DELETE FROM events 
          WHERE id = $1`,
          [id]
        );
        await client.query("COMMIT");

        return true 


    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
      client.release();
    }
}