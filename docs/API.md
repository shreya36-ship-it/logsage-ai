# LogSage AI — API Reference

Base URL (local dev): `http://localhost:8000/api`
Interactive Swagger docs: `http://localhost:8000/docs`

## Authentication
| Method | Endpoint         | Auth | Description                    |
|--------|------------------|------|---------------------------------|
| POST   | `/auth/register` | none | Create a new user, returns JWT |
| POST   | `/auth/login`    | none | Log in, returns JWT            |
| GET    | `/auth/me`       | JWT  | Current user profile           |

Send the JWT as `Authorization: Bearer <token>` on all subsequent requests.

## Logs
| Method | Endpoint         | Role required          | Description                  |
|--------|------------------|-------------------------|-------------------------------|
| POST   | `/upload`        | devops_engineer, admin | Upload a .txt/.log/.csv file  |
| GET    | `/logs`          | any authenticated      | List logs (filterable, paged) |
| GET    | `/logs/{id}`     | any authenticated      | Get a single log entry        |
| DELETE | `/logs/{id}`     | devops_engineer, admin | Delete a log entry            |

`GET /logs` query params: `date_from`, `date_to`, `service`, `level`, `keyword`, `ip_address`, `module`, `page`, `page_size`.

## Dashboard
| Method | Endpoint      | Description                              |
|--------|---------------|-------------------------------------------|
| GET    | `/dashboard`  | Full dashboard payload (metrics + charts) |
| GET    | `/metrics`    | Just the top-line metrics                 |

## AI
| Method | Endpoint             | Body                                  |
|--------|----------------------|-----------------------------------------|
| POST   | `/ai/summarize`      | `{ "uploaded_file_id": "..." }`         |
| POST   | `/ai/root-cause`     | `{ "uploaded_file_id": "..." }`         |
| POST   | `/ai/recommendations`| `{ "uploaded_file_id": "..." }`         |
| POST   | `/ai/chat`           | `{ "question": "...", "uploaded_file_id": "optional" }` |

If no `GOOGLE_API_KEY` / `OPENAI_API_KEY` is configured, these endpoints return a clearly-labeled mock
response so the rest of the app remains fully testable offline.

## Search
| Method | Endpoint  | Description               |
|--------|-----------|-----------------------------|
| GET    | `/search?q=...` | Free-text search across logs |
