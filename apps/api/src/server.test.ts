import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "./server";

describe("CRM API", () => {
  it("lists leads with pagination", async () => {
    const response = await request(app).get("/api/v1/leads?page=1&limit=20");
    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThan(0);
  });

  it("rejects invalid lead input", async () => {
    const response = await request(app).post("/api/v1/leads").send({ name: "x", email: "invalid" });
    expect(response.status).toBe(422);
  });

  it("returns not found for unknown lead", async () => {
    const response = await request(app).patch("/api/v1/leads/missing").send({ name: "Updated" });
    expect(response.status).toBe(404);
  });

  it("provides readiness and liveness checks", async () => {
    expect((await request(app).get("/health/live")).status).toBe(200);
    expect((await request(app).get("/health/ready")).status).toBe(200);
  });

  it("returns an invalid import for missing rows", async () => {
    const response = await request(app).post("/api/v1/imports").send({});
    expect(response.status).toBe(422);
  });

  it("deduplicates lead-capture webhook events", async () => {
    const payload = { name: "Captured Lead", email: "captured@example.test" };
    const first = await request(app)
      .post("/api/v1/webhooks/lead-capture")
      .set("Idempotency-Key", "capture-regression-1")
      .send(payload);
    const second = await request(app)
      .post("/api/v1/webhooks/lead-capture")
      .set("Idempotency-Key", "capture-regression-1")
      .send(payload);
    expect(first.status).toBe(202);
    expect(second.body.data.status).toBe("already_processed");
  });
});
