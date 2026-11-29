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

export const get_single_event_repository = async (id:number) => {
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

    const rusult = await pool.query(query,[id]);

    const event = rusult.rows[0];

    if(!event){
        return null; 
    }

    // separate organaizer information event information 

    const {
        organaizer_user_id,
        organaizer_name,
        organaizer_email,
        ...event_data
    } = event

    return {
        ...event_data,
        organaizer:{
          id:organaizer_user_id,
          name:organaizer_name,
          email:organaizer_email
        }
    }
}

