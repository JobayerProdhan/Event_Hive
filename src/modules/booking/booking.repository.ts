import { pool } from "../../config/db.js";

export const create_booking_repository = async (
  event_id: number,
  attendee_id: number,
  tickets_booked: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find and lock the event
    const event_result = await client.query(
      `SELECT id, organizer_id, date, price, available_seats
             FROM events
             WHERE id = $1
             FOR UPDATE`,
      [event_id],
    );

    const event = event_result.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    // 2. Prevent organizer from booking own event
    if (event.organizer_id === attendee_id) {
      throw new Error("OWN_EVENT_BOOKING");
    }

    // 3. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new Error("EVENT_ALREADY_PASSED");
    }

    // 4. Check available seats
    if (event.available_seats < tickets_booked) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    // 5. Decrease available seats
    await client.query(
      `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // 6. Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // 7. Insert booking
    const booking_result = await client.query(
      `INSERT INTO bookings
                (event_id, attendee_id, tickets_booked, total_price, status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
      [event_id, attendee_id, tickets_booked, total_price, "confirmed"],
    );

    await client.query("COMMIT");

    return booking_result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const get_user_bookings_repository = async (attendee_id: number) => {
  const result = await pool.query(
    `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
         FROM bookings b
         JOIN events e
            ON b.event_id = e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC`,
    [attendee_id],
  );

  return result.rows;
};

export const cancel_booking_repository = async (
  booking_id: number,
  attendee_id: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    //1. Find and lock the booking
    const booking_result = await client.query(
      `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
      [booking_id],
    );

    const booking = booking_result.rows[0];

    if (!booking) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    // Checking booking owenership
    if (booking.attendee_id !== attendee_id) {
      throw new Error("FORBIDDEN");
    }

    if (booking.status === "cancelled") {
      throw new Error("BOOKING_ALREADY_CANCELLED");
    }

    const event_result = await client.query(
            `SELECT id, date
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [booking.event_id]
        );
    
    const event = event_result.rows[0];

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        // 5. Check whether event has already started
        if (new Date(event.date).getTime() <= Date.now()) {
            throw new Error("EVENT_ALREADY_STARTED");
        }

        // 6. Update booking status
        const updated_booking_result = await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [booking_id]
        );

        // 7. Restore available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        return updated_booking_result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
