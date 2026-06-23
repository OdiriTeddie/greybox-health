# Greybox Healthcare Management

A Next.js healthcare management application with patient registration,
appointment administration, and an admin-only Patient Alert Management feature.

## Patient Alert Management

Administrators can:

- View patient alerts with loading, error, empty, and populated states.
- Create alerts with validated patient name, alert type, severity, and description.
- Change alert status to Open, In Progress, or Resolved.
- Receive Appwrite realtime create, update, and delete events.
- Search by patient name.
- Filter by severity and status.

The alert routes and server actions are protected by a signed, HTTP-only admin
session cookie.

## Technology

- Next.js 14 and React 18
- TypeScript
- Appwrite server and browser SDKs
- React Hook Form and Zod
- Tailwind CSS and Radix UI
- Sonner notifications
- Vitest and React Testing Library

## Local setup

### Prerequisites

- Node.js
- npm
- An Appwrite project

### Install dependencies

```bash
npm install
```

### Environment variables

Copy the example file:

```powershell
Copy-Item .env.example .env.local
```

Then replace every placeholder in `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_ENDPOINT` | Appwrite regional API endpoint, including `/v1` |
| `NEXT_PUBLIC_APPWRITE_PROJECT_ID` | Public project ID used by browser realtime |
| `PROJECT_ID` | Server-side Appwrite project ID |
| `API_KEY` | Server API key with required database, user, messaging, and storage scopes |
| `DATABASE_ID` | Appwrite database ID |
| `PATIENT_COLLECTION_ID` | Existing patient collection ID |
| `APPOINTMENT_COLLECTION_ID` | Existing appointment collection ID |
| `PATIENT_ALERT_COLLECTION_ID` | Patient alerts collection ID |
| `NEXT_PUBLIC_BUCKET_ID` | Existing identification-document bucket ID |
| `DOCTOR_COLLECTION_ID` | Optional legacy doctor collection ID |
| `ADMIN_PASSKEY` | Six-character admin passkey, validated only on the server |
| `ADMIN_SESSION_SECRET` | Random secret of at least 32 characters used to sign admin sessions |

`PROJECT_ID` and `NEXT_PUBLIC_APPWRITE_PROJECT_ID` must identify the same
Appwrite project. Never expose `API_KEY` or `ADMIN_SESSION_SECRET` through a
`NEXT_PUBLIC_` variable.

Environment variables are validated at startup. Missing or invalid values
produce an explicit configuration error.

## Appwrite Patient Alerts collection

Create a collection and assign its ID to `PATIENT_ALERT_COLLECTION_ID`.

| Attribute | Type | Required | Values/default |
| --- | --- | --- | --- |
| `patientName` | Text | Yes | — |
| `alertType` | Text | Yes | — |
| `severity` | Enum | Yes | `low`, `medium`, `high` |
| `status` | Enum | Yes | `open`, `in_progress`, `resolved`; default `open` |
| `description` | Text | Yes | — |

Appwrite automatically supplies `$id`, `$createdAt`, and `$updatedAt`.

### Permissions

For the current assessment setup:

- Keep collection `read("any")` so anonymous browser realtime subscriptions work.
- Remove public create, update, and delete permissions.
- Create and update operations run through protected server actions using the
  server API key.
- Keep document security disabled unless document-level permissions are also
  implemented.

This temporary read permission exposes alert data to anyone with project and
collection identifiers. A production healthcare system should use Appwrite user
authentication or replace browser realtime with a protected server-mediated
mechanism.

### Realtime platform

In Appwrite Console, add one Web platform with:

```text
localhost
```

Remove duplicate localhost platforms.

## Running the application

```bash
npm run dev
```

The development command uses Turbopack because the Webpack development compiler
was unreliable with this project on Windows.

Open:

- Patient registration: `http://localhost:3000`
- Admin login: `http://localhost:3000/?admin=true`
- Admin appointments: `http://localhost:3000/admin`
- Patient alerts: `http://localhost:3000/patient-alerts`

Only run one development server for this repository. Multiple servers writing
to the same `.next` directory can corrupt the cache.

If that happens:

```powershell
Get-Process node | Stop-Process -Force
Remove-Item -Recurse -Force .next
npm run dev
```

The first command stops all Node processes, including unrelated Node
applications.

## Quality commands

```bash
npm run lint
npx tsc --noEmit
npm test
npm run test:coverage
npm run build
```

Vitest is configured with a single worker for Windows stability. Validation
tests run successfully; DOM-based component tests are included but may require
further runner stabilization on some Windows environments.

## Security notes

- Admin passkeys are checked server-side.
- The admin session is stored in a signed HTTP-only cookie.
- Admin and Patient Alerts routes redirect unauthenticated users to the login
  modal.
- Patient alert read/create/update server actions require an admin session.
- Appwrite secrets are imported only by server modules.

The original appointment administration actions should receive the same
server-action authorization treatment before production use.
