
import { pool } from "../../config/db.js";

export const create_booking_repository = async (
    event_id: number,
    attendee_id: number,
    tickets_booked: number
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
            [event_id]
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
            [tickets_booked, event_id]
        );

        // 6. Calculate total price
        const total_price = Number(event.price) * tickets_booked;

        // 7. Insert booking
        const booking_result = await client.query(
            `INSERT INTO bookings
                (event_id, attendee_id, tickets_booked, total_price, status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                "confirmed"
            ]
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
