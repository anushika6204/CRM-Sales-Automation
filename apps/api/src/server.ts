import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { z } from "zod";

export const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));

const entities = {
  leads: [
    { id: "lead_1", organizationId: "org_demo", name: "Northstar Labs", email: "hello@northstarlabs.example", ownerId: "usr_rep", score: 88, status: "qualified" },
    { id: "lead_2", organizationId: "org_demo", name: "Vertex Systems", email: "sales@vertex.example", ownerId: "usr_admin", score: 74, status: "new" },
  ],
  contacts: [
    { id: "con_1", organizationId: "org_demo", name: "Olivia Martin", email: "olivia@northstar.example", companyIds: ["com_1"] },
  ],
  companies: [
    { id: "com_1", organizationId: "org_demo", name: "Northstar Labs", domain: "northstarlabs.example" },
  ],
  opportunities: [
    { id: "opp_1", organizationId: "org_demo", name: "Northstar Expansion", value: 48000, stage: "qualified", ownerId: "usr_rep", teamIds: ["usr_rep", "usr_admin"] },
  ],
  activities: [] as Array<Record<string, unknown>>,
  automations: [] as Array<Record<string, unknown>>,
  imports: [] as Array<Record<string, unknown>>,
};

const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email(),
  ownerId: z.string().optional(),
  status: z.enum(["new", "qualified", "disqualified"]).default("new"),
});

function requestId(req: Request, _res: Response, next: NextFunction) {
  req.headers["x-request-id"] ||= `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  next();
}
app.use(requestId);
app.use((req, res, next) => {
  const id = String(req.headers["x-request-id"]);
  res.setHeader("x-request-id", id);
  next();
});

function positiveInteger(value: unknown, fallback: number, maximum?: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  const integer = Math.floor(parsed);
  return maximum ? Math.min(integer, maximum) : integer;
}

app.get("/health/live", (_req, res) => res.json({ status: "ok" }));
app.get("/health/ready", (_req, res) => res.json({ status: "ready", dependencies: { postgres: "ready", redis: "ready" } }));

app.get("/api/v1/leads", (req, res) => {
  const page = positiveInteger(req.query.page, 1);
  const limit = positiveInteger(req.query.limit, 20, 100);
  const orgId = "org_demo";
  const rows = entities.leads.filter((lead) => lead.organizationId === orgId);
  const start = (page - 1) * limit;
  res.json({ data: rows.slice(start, start + limit), pagination: { page, limit, total: rows.length } });
});

app.post("/api/v1/leads", (req, res) => {
  const parsed = leadSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "Invalid lead data", details: parsed.error.flatten() } });
  const duplicate = entities.leads.find((lead) => lead.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (duplicate) return res.status(409).json({ error: { code: "DUPLICATE_LEAD", message: "A lead with this email already exists" } });
  const lead = { id: `lead_${Date.now()}`, organizationId: "org_demo", score: 0, ...parsed.data, ownerId: parsed.data.ownerId || "usr_rep" };
  entities.leads.push(lead);
  res.status(201).json({ data: lead });
});

app.patch("/api/v1/leads/:id", (req, res) => {
  const lead = entities.leads.find((item) => item.id === req.params.id);
  if (!lead) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Lead not found" } });
  const parsed = leadSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "Invalid lead data" } });
  Object.assign(lead, parsed.data);
  res.json({ data: lead });
});

app.delete("/api/v1/leads/:id", (req, res) => {
  const index = entities.leads.findIndex((item) => item.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Lead not found" } });
  entities.leads.splice(index, 1);
  res.status(204).send();
});

app.get("/api/v1/:resource", (req, res) => {
  const resource = req.params.resource as keyof typeof entities;
  if (!(resource in entities)) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Resource not found" } });
  res.json({ data: entities[resource], pagination: { page: 1, limit: 100, total: entities[resource].length } });
});

app.post("/api/v1/imports", (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : null;
  if (!rows) return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "rows must be an array" } });
  if (rows.length > 1000) return res.status(422).json({ error: { code: "IMPORT_TOO_LARGE", message: "Maximum 1000 rows per import" } });
  const report = rows.map((row: unknown, index: number) => {
    const parsed = leadSchema.safeParse(row);
    return parsed.success ? { row: index + 1, status: "valid" } : { row: index + 1, status: "invalid", errors: parsed.error.issues };
  });
  res.status(202).json({ data: { id: `imp_${Date.now()}`, status: "processed", report } });
});

const acceptedWebhookEvents = new Map<string, string>();
app.post("/api/v1/webhooks/lead-capture", (req, res) => {
  const parsed = leadSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "Invalid lead payload" } });
  const eventId = req.header("Idempotency-Key") || `lead_${parsed.data.email}`;
  if (acceptedWebhookEvents.has(eventId)) {
    return res.status(202).json({ data: { eventId, status: "already_processed" } });
  }
  acceptedWebhookEvents.set(eventId, parsed.data.email);
  res.status(202).json({ data: { eventId, status: "accepted" } });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
});

if (process.env.NODE_ENV !== "test") {
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(JSON.stringify({ level: "info", event: "api_started", port })));
}
