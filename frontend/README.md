# Gather — Event Management Platform (Frontend)

React + Vite + Tailwind CSS frontend starter based on the Addon Shareware Event Management & Registration Platform assignment.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

The production output is generated in `dist/`, ready for S3 + CloudFront hosting.

## Current implementation
- Organization dashboard with event and registration summaries
- Events listing and search
- Five-step event creation studio
- Event details form
- Landing page section ordering and removal
- Dynamic registration field editor (label, type, required)
- Free ticket categories and capacity
- Review/publish step
- Attendee table, filtering and CSV export
- Public event page and demo registration confirmation
- Responsive dashboard layout

## Important
This is a frontend starter with demo data and local component state. It does not yet authenticate users or persist events/registrations. Connect the screens to FastAPI endpoints before treating it as a working production system.

Set `VITE_API_BASE_URL` in `.env` to your backend API URL. Never put database credentials, AWS secret keys, or other server secrets in Vite environment variables.
