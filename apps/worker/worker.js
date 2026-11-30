const { Worker } = require("bullmq");
const IORedis = require("ioredis");

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: null });
const loopGuard = new Map();

const worker = new Worker("crm-automation", async (job) => {
  const key = `${job.data.organizationId}:${job.data.triggerId}:${job.data.recordId}`;
  const runs = loopGuard.get(key) || 0;
  if (runs >= 5) throw new Error("Automation loop limit exceeded");
  loopGuard.set(key, runs + 1);
  await new Promise((resolve) => setTimeout(resolve, 20));
  return { jobId: job.id, status: "completed", action: job.data.action || "follow_up" };
}, { connection });

worker.on("failed", (job, error) => console.error(JSON.stringify({ level: "error", event: "job_failed", jobId: job?.id, error: error.message })));
worker.on("completed", (job) => console.log(JSON.stringify({ level: "info", event: "job_completed", jobId: job.id })));
