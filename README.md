# Event Management & Registration Platform

A full-stack event management platform that enables organizations to create, customize, publish, and manage events while allowing participants to register online.

## Features

### Organization Management

- Organization registration and authentication.
- Secure JWT-based authentication.
- Organization-specific event management.

### Event Management

- Create, update, publish, and unpublish events.
- Configure event details, dates, venue, and event mode.
- Manage event landing pages.
- Customize landing page sections and themes.

### Registration Form Builder

- Create customizable registration forms.
- Support multiple field types:
  - Text
  - Email
  - Number
  - Phone
  - Textarea
  - Dropdown
  - Radio buttons
  - Checkboxes
  - Date
- Configure required and optional fields.

### Ticket Management

- Create multiple ticket categories.
- Configure ticket prices and capacity.
- Set registration start and end dates.
- Manage ticket availability.

### Participant Registration

- Public event pages.
- Online participant registration.
- Required-field validation.
- Duplicate registration prevention.
- Ticket capacity validation.
- Automatic registration number generation.
- Registration confirmation emails.

### Attendee Management

- View registered participants.
- Search attendees.
- Filter by registration status.
- Export attendee records as CSV.

## Technology Stack

| Layer               | Technology                    |
| ------------------- | ----------------------------- |
| Frontend            | React.js, Vite                |
| HTTP Client         | Axios                         |
| Backend             | Python AWS Lambda             |
| API                 | Amazon API Gateway (HTTP API) |
| Database            | Supabase PostgreSQL           |
| Authentication      | JWT (HS256)                   |
| File Storage        | Amazon S3                     |
| Email Notifications | Amazon SES                    |
| Hosting             | AWS Amplify                   |

## Architecture

```text
                  React Frontend
                  (AWS Amplify)
                        |
                        v
                Amazon API Gateway
                    (HTTP API)
                        |
       +----------------+----------------+
       |                |                |
       v                v                v
   Auth Lambda      Events Lambda    Pages Lambda
       |                |                |
       +----------------+----------------+
                        |
                        v
                 Supabase PostgreSQL
                        ^
                        |
       +----------------+----------------+
       |                |                |
       v                v                v
  Forms Lambda     Tickets Lambda   Registrations Lambda
                                         |
                                         v
                                    Amazon SES

                   Attendees Lambda
                        |
                        v
                 Supabase PostgreSQL

             Amazon S3 - Event Media Storage
```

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
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Environment Variables

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=https://your-api-id.execute-api.ap-south-1.amazonaws.com
```

Never commit actual credentials or secret keys to GitHub.

Backend credentials should be configured through AWS Lambda environment variables.

## Backend Lambda Functions

| Lambda Function              | Responsibility                                      |
| ---------------------------- | --------------------------------------------------- |
| event-platform-auth          | Organization signup and login                       |
| event-platform-events        | Event creation and management                       |
| event-platform-pages         | Landing page configuration                          |
| event-platform-forms         | Registration form management                        |
| event-platform-tickets       | Ticket category management                          |
| event-platform-registrations | Public event retrieval and participant registration |
| event-platform-attendees     | Attendee listing, filtering, and CSV export         |

## Deployment

### Frontend

The React application is deployed using AWS Amplify and connected to the GitHub repository.

### Backend

Independent Python AWS Lambda functions are connected through Amazon API Gateway HTTP API routes.

### Database

Supabase PostgreSQL stores organizations, users, events, landing pages, registration forms, ticket categories, registrations, and registration answers.

## Security

- JWT-based organization authentication.
- Organization-level authorization.
- Server-side validation of event ownership.
- Registration validation and duplicate prevention.
- Backend secrets kept outside the frontend.
- Public endpoints restricted to published event information.

## Future Improvements

- QR-code-based ticket verification.
- Online payment gateway integration.
- Automated attendee check-in.
- Event analytics dashboard.
- Advanced landing page editor.
- Role-based organization team management.

## License

This project is developed as part of a software engineering assignment.
