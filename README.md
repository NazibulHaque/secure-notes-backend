# Secure Note-Taking API

REST API built with Node.js, Express, MongoDB/Mongoose, JWT and bcryptjs.

## Requirements

- Node.js 20 or newer
- MongoDB Atlas or local MongoDB

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set your MongoDB URI, JWT secret and client origin.

```bash
npm run dev
```

API health check: `GET http://localhost:5000/`

Create the initial administrator after configuring `.env`:

```bash
npm run seed:admin
```

Do not commit `.env`.

## Authentication

Register: `POST /api/auth/register`

```json
{
  "name": "Test User",
  "email": "user@example.com",
  "password": "password123",
  "interests": ["reading", "chess"]
}
```

Login: `POST /api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Use the returned token as `Authorization: Bearer <token>` for protected endpoints.

## Routes

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/users/me` | Authenticated |
| GET | `/api/users?page=1&limit=10` | Admin |
| POST | `/api/users` | Admin |
| GET | `/api/users/:id` | Admin |
| PATCH | `/api/users/:id` | Admin |
| DELETE | `/api/users/:id` | Admin |
| GET | `/api/notes?page=1&limit=10` | Authenticated; user sees own, admin sees all |
| POST | `/api/notes` | Authenticated |
| GET | `/api/notes/:id` | Owner or admin |
| PATCH | `/api/notes/:id` | Owner |
| DELETE | `/api/notes/:id` | Owner |
| GET | `/api/posts?page=1&limit=10` | Public |
| POST | `/api/posts` | Authenticated |
| GET | `/api/admin/interests?page=1&limit=10` | Admin |
| GET | `/api/admin/users/:userId/posts?page=1&limit=10` | Admin |

## Index strategy

- `users.email` unique: registration/login lookup and duplicate prevention.
- `users.createdAt, users._id`: admin user list ordering and pagination.
- `notes.user, notes.createdAt, notes._id`: user's notes filtered by owner and sorted newest-first.
- `notes.createdAt, notes._id`: admin all-notes listing.
- `posts.user, posts.createdAt, posts._id`: `$lookup` author match and newest-first post retrieval.

MongoDB automatically creates `_id` indexes. No separate `interests` index is added because the required unwind/group aggregation does not by itself justify one.

## Aggregations

1. `GET /api/admin/interests` uses exactly one `User.aggregate()` call with `$unwind`, `$group`, `$sort`, `$skip` and `$limit`.
2. `GET /api/admin/users/:userId/posts` uses one `User.aggregate()` call with `$lookup`. The lookup's nested pipeline sorts and paginates the matching posts.

## Notes

- Public registration always assigns the `user` role.
- Admin creation is handled by the one-time seed script.
- Passwords are hashed with bcrypt and excluded from normal query results.
- Admin can view all notes but can edit/delete only their own notes, matching the task's stated permissions.
- For production, add stricter request validation, rate limiting, security headers, structured logging, and a more robust token/session lifecycle.
