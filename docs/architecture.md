# Architecture

```text
Browser -> Next.js UI -> Express CRM API -> PostgreSQL
                      \-> Redis/BullMQ -> Automation worker
                      \-> FastAPI -> Lead/import and forecast analytics
```

## Service boundaries

| Service | Authoritative data | Responsibility |
|---|---|---|
| Next.js | None | Responsive UI, query state, navigation |
| Express | CRM entities, imports, automation definitions | Validation, access control, workflows, webhooks |
| FastAPI | None | Import validation and sales calculations |
| PostgreSQL | Organizations, users, contacts, companies, opportunities, audit records | Transactions and integrity |
| Redis | Temporary job state | Retry queues and delayed jobs |

## Integrity decisions

- Contact-company links use a composite primary key.
- Opportunity-team links use a composite primary key.
- Organization IDs scope tenant data.
- Optimistic concurrency is represented by the opportunity `version` column.
- Unique organization/domain and normalized email deduplication prevent common duplicates.
- Import processing accepts a maximum 1,000 rows in the bounded service.
- Automation executions stop after five nested executions to prevent loops.
- Webhooks use an `Idempotency-Key` header.

## Operational endpoints

- `GET /health/live`
- `GET /health/ready`
- `GET /api/v1/leads`
- `POST /api/v1/leads`
- `PATCH /api/v1/leads/:id`
- `DELETE /api/v1/leads/:id`
