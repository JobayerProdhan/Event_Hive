import { pool } from "../../config/db.js";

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
    query += `ORDER BY created_at DESC`;

    const result = await pool.query(query, values);

    return result.rows;
};
