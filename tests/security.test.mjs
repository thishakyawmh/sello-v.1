import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bootstrap = read("../app/api/setup/admin/route.ts");
const envRoute = read("../app/api/setup/env-check/route.ts");
const envChecker = read("../lib/env-checker.ts");
const stripeWebhook = read("../app/api/webhook/stripe/route.ts");

test("admin bootstrap requires a one-time secret and refuses repeat promotion", () => {
  assert.match(bootstrap, /ADMIN_BOOTSTRAP_SECRET/);
  assert.match(bootstrap, /timingSafeEqual/);
  assert.match(bootstrap, /User\.exists/);
  assert.match(bootstrap, /already exists/);
  assert.match(bootstrap, /export async function GET/);
  assert.match(bootstrap, /status: 405/);
});

test("environment diagnostics are admin-only and bounded", () => {
  assert.match(envRoute, /isAdmin\(\)/);
  assert.match(envRoute, /8 \* 1024/);
  assert.match(envRoute, /variables\.length > 50/);
  assert.doesNotMatch(envRoute, /message: \(error as Error\)\.message/);
});

test("environment checker reports presence without serializing secret values", () => {
  assert.match(envChecker, /value: undefined/);
  assert.match(envChecker, /const isSet = !!value/);
});

test("Stripe webhook fails closed without its signing secret and does not log signatures", () => {
  assert.match(stripeWebhook, /if \(!webhookSecret\)/);
  assert.doesNotMatch(stripeWebhook, /signature\?\.slice/);
});
