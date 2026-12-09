# Gatherly — Event Management Frontend

React + Vite + Tailwind CSS frontend for the existing Event Management & Registration Platform backend.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- npm
- Access to the configured AWS API Gateway backend

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` to the API Gateway base URL. Do not append `/api`.

## Build

```bash
npm run build
npm run preview
```

## Implemented routes
- `/auth` — organization signup and login
- `/app` — dashboard
- `/app/events` — event listing, search and status filtering
- `/app/events/new` — event creation wizard
- `/app/events/:eventId/studio` — event editing wizard
- `/app/attendees` — attendee search, filtering, pagination and CSV export
- `/event/:slug` — public event page and dynamic registration

## Backend endpoints used
- `POST /auth/signup`, `POST /auth/login`
- `GET /events`, `GET /events/{event_id}`, `POST /events`, `PATCH /events/{event_id}`
- `POST /events/{event_id}/publish`
- `GET|PUT /events/{event_id}/page`
- `GET|PUT /events/{event_id}/form`
- `GET|PUT /events/{event_id}/tickets`
- `GET /events/{event_id}/attendees`, `GET /events/{event_id}/attendees/export`
- `GET /public/events/{slug}`
- `POST /public/events/{event_id}/register`

## Backend contract items to verify
The supplied API handoff explicitly says the `POST /events` route was not confirmed. The create-event wizard calls it and expects the response to contain `id` or `event.id`. Confirm that route and response before relying on event creation.

The landing page, registration form, ticket save and public registration payloads follow the conceptual payloads in the supplied handoff. Verify the exact current Lambda request/response shapes. Ticket category ID preservation depends on the backend save RPC accepting existing IDs; the UI passes IDs through when present.

The supplied backend handoff did not document a dashboard analytics endpoint. The dashboard therefore derives event totals from `GET /events`; attendee totals are not fabricated and are shown as unavailable until an aggregate endpoint exists.

## Important
- The frontend never connects directly to Supabase.
- JWT is stored in `localStorage` under `access_token` and attached as a Bearer token.
- No secrets belong in Vite environment variables. Only public API base URLs belong here.
- The public event URL is `/event/:slug`; configure the hosting platform to serve `index.html` for SPA routes.
- Amazon SES email delivery remains a backend responsibility.
