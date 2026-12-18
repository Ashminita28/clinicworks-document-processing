import assert from "node:assert/strict";
import { test } from "node:test";
import { Request, Response } from "express";
import { Database } from "../src/config/database";
import { healthController } from "../src/controllers/healthController";

const check = async (healthy: boolean) => {
  const sent: { status?: number; body?: unknown } = {};
  const response = {
    status: (status: number) => {
      sent.status = status;
      return response;
    },
    json: (body: unknown) => {
      sent.body = body;
      return response;
    },
  };
  const database = { isHealthy: async () => healthy } as Database;
  await healthController(database).check({} as Request, response as unknown as Response);
  return sent;
};

test("health returns 200 when the database answers", async () => {
  assert.deepEqual(await check(true), { status: 200, body: { status: "ok", db: "ok" } });
});

test("health returns 503 when the database is down", async () => {
  assert.deepEqual(await check(false), { status: 503, body: { status: "degraded", db: "unreachable" } });
});
