# Event Management & Registration Platform

A full-stack, serverless platform that enables organizations to create, customize, publish, and manage events while allowing participants to register online.
Demo Video: https://drive.google.com/file/d/1gyxtNzCCOZBwkGftyP9yf7U_B2D3weG-/view?usp=drive_link

## Features

- **Organization Management:** Signup, login, JWT authentication, and organization-specific access.
- **Event Management:** Create, update, publish, and manage events.
- **Landing Page Builder:** Customize event pages, sections, and themes.
- **Registration Form Builder:** Dynamic fields with validation and multiple input types.
- **Ticket Management:** Multiple ticket categories, pricing, capacity, and availability.
- **Participant Registration:** Public event registration, duplicate prevention, and confirmation emails.
- **Attendee Management:** Search, filter, and export attendee records as CSV.

## Technology Stack

| Layer               | Technology                    |
| ------------------- | ----------------------------- |
| Frontend            | React.js, Vite                |
| HTTP Client         | Axios                         |
| Backend             | Python, AWS Lambda            |
| API                 | Amazon API Gateway (HTTP API) |
| Database            | Supabase PostgreSQL           |
| Authentication      | JWT (HS256)                   |
| File Storage        | Amazon S3                     |
| Email Notifications | Amazon SES                    |
| Hosting             | AWS Amplify                   |

## Architecture

The platform uses a serverless architecture with independent Lambda functions handling different application modules.

## Architecture

The platform follows a serverless architecture in which the frontend communicates with seven independent AWS Lambda functions through Amazon API Gateway. Supabase PostgreSQL handles data persistence, while Amazon S3 and SES provide storage and email services.

```text
                         ┌──────────────────────────┐
                         │          USERS           │
                         │  Organizations/Attendees │
                         └────────────┬─────────────┘
                                      │
                         ┌────────────▼─────────────┐
                         │       FRONTEND            │
                         │     React.js + Vite       │
                         │      AWS Amplify          │
                         └────────────┬─────────────┘
                                      │ HTTPS
                         ┌────────────▼─────────────┐
                         │      API GATEWAY          │
                         │         HTTP API          │
                         └────────────┬─────────────┘
                                      │
              ┌───────────────┬───────┼───────┬───────────────┐
              │               │       │       │               │
              ▼               ▼       ▼       ▼               ▼
        ┌──────────┐    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
        │   AUTH   │    │  EVENTS  │ │  PAGES   │ │  FORMS   │ │ TICKETS  │
        │  LAMBDA  │    │  LAMBDA  │ │  LAMBDA  │ │  LAMBDA  │ │  LAMBDA  │
        └────┬─────┘    └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘
             │               │            │            │            │
             └───────────────┴────────────┴────────────┴────────────┘
                                      │
                            ┌─────────▼─────────┐
                            │                   │
                   ┌────────▼────────┐  ┌───────▼────────┐
                   │    SUPABASE     │  │ REGISTRATIONS  │
                   │   POSTGRESQL    │  │     LAMBDA     │
                   │                 │  └───────┬────────┘
                   └────────▲────────┘          │
                            │            ┌──────▼────────┐
                            └────────────│   ATTENDEES   │
                                         │     LAMBDA    │
                                         └──────┬────────┘
                                                │
                                         ┌──────▼────────┐
                                         │    SUPABASE   │
                                         │   POSTGRESQL  │
                                         └───────────────┘


                 ┌──────────────────────────────────────┐
                 │          SUPPORTING SERVICES         │
                 │                                      │
                 │   ┌────────────┐   ┌─────────────┐  │
                 │   │  AMAZON S3 │   │  AMAZON SES │  │
                 │   │ File Store │   │ Email Alerts│  │
                 │   └────────────┘   └─────────────┘  │
                 └──────────────────────────────────────┘
```

**Core Components**

- **Frontend:** React.js hosted on AWS Amplify.
- **API Layer:** Amazon API Gateway (HTTP API).
- **Backend:** Seven independent Python AWS Lambda functions.
- **Database:** Supabase PostgreSQL.
- **Storage:** Amazon S3.
- **Notifications:** Amazon SES.

Actual Architecture Image: (mermaid-diagram.png)

**Core Components:**

- **Frontend:** React.js hosted on AWS Amplify.
- **API Layer:** Amazon API Gateway.
- **Backend:** Seven independent Python Lambda functions.
- **Database:** Supabase PostgreSQL.
- **Storage:** Amazon S3.
- **Notifications:** Amazon SES.

## Backend Lambda Functions

| Function                       | Responsibility                          |
| ------------------------------ | --------------------------------------- |
| `event-platform-auth`          | Organization signup and login           |
| `event-platform-events`        | Event management                        |
| `event-platform-pages`         | Landing page configuration              |
| `event-platform-forms`         | Registration form management            |
| `event-platform-tickets`       | Ticket category management              |
| `event-platform-registrations` | Public event retrieval and registration |
| `event-platform-attendees`     | Attendee management and CSV export      |

## Project Structure

```text
EventManagementPlatform/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── assets/
│   └── architecture.png
│
├── .gitignore
└── README.md
```

## Environment Setup

Create a `.env` file inside `frontend/`:

```env
VITE_API_BASE_URL=https://your-api-id.execute-api.ap-south-1.amazonaws.com
```

Never commit credentials or secret keys to GitHub. Configure backend credentials through AWS Lambda environment variables.

## Run Locally

```bash
git clone <repository-url>
cd EventManagementPlatform/frontend
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

## Deployment

- **Frontend:** AWS Amplify, connected to GitHub.
- **Backend:** Python AWS Lambda.
- **API:** Amazon API Gateway HTTP API.
- **Database:** Supabase PostgreSQL.
- **Storage:** Amazon S3.
- **Email:** Amazon SES.

## Future Enhancements

- QR-code ticket verification.
- Online payment integration.
- Automated attendee check-in.
- Event analytics dashboard.
- Role-based organization management.

## License

Developed as part of a software engineering assignment.
