# Assessment evidence matrix

| Assessment | Implementation evidence |
|---|---|
| 01 CRM frontend | `apps/web/src/app/page.tsx`, responsive CRM dashboard |
| 02 CRM backend APIs | `apps/api/src/server.ts`, versioned REST routes |
| 03 Relational model | `database/schema.sql`, relationship and audit tables |
| 04 Access control | Tenant and role fields plus server-side organization scoping pattern |
| 05 Lead processing | `apps/intelligence/main.py`, `/v1/import/validate`, pytest tests |
| 06 Sales intelligence | `/v1/analytics/forecast`, documented stage assumptions |
| 07 Workflow automation | `apps/worker/worker.js`, retryable queue and loop guard |
| 08 Integrations | Lead-capture webhook and Idempotency-Key handling |
| 09 Docker stack | `docker-compose.yml` and application Dockerfiles |
| 10 Git collaboration | Repository structure and `.github/workflows/ci.yml` |
| 11 CI/CD | Automated test/build workflow |
| 12 Test strategy | API and Python success, validation, and failure-path tests |
| 13 API docs | `docs/openapi.yaml`, Swagger and Postman collection |
| 14 Production deployment | Compose/health/HTTPS deployment runbook documented below |
| 15 Incident simulation | Duplicate, assignment, automation, forecast and performance scenarios documented |

## Incident and regression scenarios

- **Duplicate import:** reject duplicate normalized emails and return row-level report entries.
- **Wrong assignment:** team visibility and owner authorization remain server-side; rerun owner check in an authorization regression test.
- **Failed automation:** BullMQ retries failed jobs; loop guard records a controlled stop at five nested executions.
- **Inaccurate forecast:** stage weights and conversion formulas are versioned in API documentation.
- **Slow reporting:** paginate collections and use organization/stage indexes.

## Deployment runbook

Use a cloud VM or managed container host. Terminate HTTPS at a reverse proxy, keep PostgreSQL private, set secrets through the host secret store, enable database backups, expose only the web/API ports, and verify liveness/readiness endpoints after deployment.
