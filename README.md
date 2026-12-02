# EventHive — Event Management API

A RESTful Event Management API built with **Node.js, Express, TypeScript, and PostgreSQL**. It supports user authentication, role-based authorization, event management, ticket booking, and booking cancellation.

## Live Deployment

**Base URL:** https://event-hive-lovat.vercel.app/api/v1


## Features

- User registration and login with JWT authentication
- Role-based access control (`organizer` and `attendee`)
- Create, view, update, and delete events
- Search events by title and description
- Book event tickets and manage seat availability
- Cancel bookings and restore available seats
- Password hashing with bcrypt
- PostgreSQL transactions for booking operations
- Centralized error handling

## Tech Stack

- Node.js
- Express.js 5
- TypeScript
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`)
- bcrypt

## Project Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd EventHive
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3750
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

A `.env.example` file is also included in the project:

```env
PORT=3750
DATABASE_URL=
JWT_SECRET=
```

### 4. Run the development server

```bash
npm run dev
```

The API will run at:

```text
http://localhost:3750
```

## API Documentation

**Base URL**

```text
https://event-hive-lovat.vercel.app/api/v1
```

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive JWT |

**Signup request:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

`role` is optional and defaults to `attendee`. Supported roles: `attendee`, `organizer`.

**Login request:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Get all events |
| GET | `/events?search=music` | Public | Search events |
| GET | `/events/:id` | Public | Get event details |
| PATCH | `/events/:id` | Event owner (Organizer) | Update an event |
| DELETE | `/events/:id` | Event owner (Organizer) | Delete an event |

**Create event request:**

```json
{
  "title": "Tech Conference 2026",
  "description": "A technology conference",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 500
}
```

**Update event request:**

Send only the fields you want to update.

```json
{
  "title": "Updated Tech Conference",
  "total_seats": 120
}
```

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Book event tickets |
| GET | `/bookings` | Authenticated | Get current user's bookings |
| PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

**Create booking request:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Cancel booking:**

```text
PATCH /bookings/1/cancel
```

### Authentication Header

For protected endpoints, include your JWT in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a raw JWT token in the authorization header.

## Response Format

**Successful response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

**Error response:**

```json
{
  "success": false,
  "message": "Invalid request",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Validation or business-rule error |
| 401 | Authentication required or invalid credentials |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Conflict or duplicate resource |
| 500 | Internal server error |

## Project Architecture

The project follows a modular architecture:

```text
src/
├── config/
├── errors/
├── middleware/
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── utils/
├── app.ts
└── server.ts
```

**Request flow:**

```text
Route → Middleware → Controller → Service → Repository → PostgreSQL
```

Each layer has a specific responsibility, keeping the application organized and maintainable.

## Author

**Jobayer Prodhan**  
Mathematics Graduate | Aspiring Software Engineer


