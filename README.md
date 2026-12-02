# EventHive — Event Management API

A RESTful Event Management Backend built with **Node.js, Express.js, TypeScript, and PostgreSQL**.

<text> </text>

**Live API:** https://event-hive-lovat.vercel.app/

## Features

- JWT Authentication & Role-Based Authorization
- User Registration and Login
- Event Creation, Management & Search
- Ticket Booking & Cancellation
- Real-time Seat Availability Management
- Secure Password Hashing with bcrypt
- PostgreSQL Transactions
- Centralized Error Handling

## Tech Stack

- Node.js & Express.js 5
- TypeScript
- PostgreSQL & pg
- JWT & bcrypt

## API Endpoints

Base URL: `https://event-hive-lovat.vercel.app/api/v1`

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Organizer |
| DELETE | `/events/:id` | Organizer |
| POST | `/bookings` | Authenticated |
| GET | `/bookings` | Authenticated |
| PATCH | `/bookings/:id/cancel` | Authenticated |

## Getting Started

```bash
git clone <YOUR_REPOSITORY_URL>
cd EventHive
npm install
```

Create a `.env` file:

```env
PORT=3750
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
```

Run locally:

```bash
npm run dev
```

## Architecture

```text
Route → Middleware → Controller
      → Service → Repository → PostgreSQL
```

## Author

**Jobayer Prodhan**

Aspiring Software Engineer

