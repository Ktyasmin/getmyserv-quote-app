# Request a Quote — GetMyServ Skill Task

A small full-stack app: a customer posts a service request (title, category,
budget in AED, city, contact details), providers send quotes, and each request
shows how many quotes it has received.

## Tech stack
- **Frontend:** Next.js (App Router) + TypeScript + React, mobile-responsive CSS
- **API:** Node.js + Express + TypeScript (`server/`)
- **Database / ORM:** MySQL with Drizzle ORM (`server/schema.mysql.ts`,
  `server/repository.ts`). Set `DATABASE_URL=mysql://...` and the API uses
  MySQL; tables are created automatically on start. A SQLite/libSQL
  fallback with the same tables (`server/schema.ts`) is included so the
  demo also runs with no database server installed.
- **Validation:** shared rules in `server/validation.ts`, clear per-field errors
- **Tests:** Node test runner, `tests/validation.test.ts` (4 tests)

## AI assistance disclosure
I used AI tools (Muse) to help design, write and debug this code, as allowed
by the task instructions. I reviewed the code, ran the tests and the app
myself, and I can explain how it works: the form posts to the Express API,
the API validates the input, Drizzle saves it to the database, and the list
endpoint returns each request with its quote count.

My background is React, Node.js, Express and MySQL. Next.js, TypeScript and
Drizzle were new to me in this task, which is where AI help was most useful.

## Setup (MySQL, as asked in the task)
```bash
docker compose up -d        # MySQL 8 on localhost:3306 (quote_app)
npm install
cp .env.example .env        # DATABASE_URL already points at that MySQL
npm run db:seed             # 3 sample requests + quotes
npm run dev                 # web http://localhost:3000  +  API http://localhost:4000
```
No Docker/MySQL handy? Set `DATABASE_URL=file:./dev.db` in `.env` instead
and the same app runs on the SQLite fallback, same seed and API.

## Tests
```bash
npm test            # 4 validation tests
```

## API
| Method | Route | What it does |
|---|---|---|
| GET | `/health` | health check |
| GET | `/api/requests?category=Cleaning` | list requests (optional filter), each with `quoteCount` and quotes |
| POST | `/api/requests` | create request; 400 with per-field `errors` if invalid |
| POST | `/api/requests/:id/quotes` | provider adds a quote to a request |
| GET | `/api/stats` | total requests, total quotes, count by category |

Example:
```bash
curl -X POST http://localhost:4000/api/requests -H "Content-Type: application/json" \
 -d '{"title":"AC service","category":"AC Repair","budgetAed":250,"city":"Dubai","name":"Sara","email":"sara@example.com","phone":"+971500000001"}'
```

## How the database choice works
`server/repository.ts` is the only file that knows which database is in
use. If `DATABASE_URL` starts with `mysql://` it connects with
`drizzle-orm/mysql2` and creates the `quote_requests` + `quotes` tables
if needed; otherwise it uses the SQLite fallback. Routes, validation and
the frontend are identical either way. `GET /health` reports which
database is active.

## What I would add next
Provider login, accept-a-quote flow, email notifications, pagination,
and deployment (Vercel for web + a small Node host for the API).
