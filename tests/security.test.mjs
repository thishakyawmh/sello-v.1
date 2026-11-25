import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bootstrap = read("../app/api/setup/admin/route.ts");
const envRoute = read("../app/api/setup/env-check/route.ts");
const envChecker = read("../lib/env-checker.ts");
const stripeWebhook = read("../app/api/webhook/stripe/route.ts");
const mockPayment = read("../app/api/payment/execute/route.ts");
const checkoutOrder = read("../app/api/checkout/order/[orderId]/route.ts");
const invoiceRoute = read("../app/api/public/invoice/[orderId]/route.ts");
const databaseHealth = read("../app/api/health/database/route.ts");
const rateLimitHealth = read("../app/api/health/rate-limits/route.ts");
const createIntent = read("../app/api/payments/stripe/create-intent/route.ts");
const resendRoute = read("../app/api/resend/send/route.ts");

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

test("mock payment is non-production only and tied to the authenticated order owner", () => {
  assert.match(mockPayment, /NODE_ENV === "production"/);
  assert.match(mockPayment, /ALLOW_MOCK_PAYMENTS !== "true"/);
  assert.match(mockPayment, /const \{ userId \} = await auth\(\)/);
  assert.match(mockPayment, /userId,/);
  assert.match(mockPayment, /paymentStatus: PaymentStatus\.PENDING/);
});

test("order summaries and invoices require authentication and owner/admin authorization", () => {
  for (const route of [checkoutOrder, invoiceRoute]) {
    assert.match(route, /await auth\(\)/);
    assert.match(route, /await isAdmin\(\)/);
    assert.match(route, /order\.userId !== userId/);
    assert.match(route, /Cache-Control.*private, no-store/);
  }
  assert.match(checkoutOrder, /select\("_id orderNumber userId storeId createdAt status paymentStatus paymentMethod pricing\.total customerInfo\.address"\)/);
  assert.match(checkoutOrder, /store: store \? \{ name: store.name \} : null/);
});

test("production health endpoints fail closed without their token", () => {
  for (const route of [databaseHealth, rateLimitHealth]) {
    assert.match(route, /NODE_ENV === "production" && !expectedToken/);
  }
});

test("unsafe unfinished payment and email endpoints are disabled", () => {
  assert.match(createIntent, /status: 410/);
  assert.match(resendRoute, /status: 410/);
});


const planRequests = read("../app/api/admin/plan-requests/route.ts");

test("plan request moderation uses database-backed admin role and bounded inputs", () => {
  assert.match(planRequests, /await isAdmin\(\)/);
  assert.doesNotMatch(planRequests, /publicMetadata\?\.role/);
  assert.match(planRequests, /limit > 100/);
  assert.match(planRequests, /8 \* 1024/);
  assert.match(planRequests, /mongoose\.Types\.ObjectId\.isValid/);
  assert.match(planRequests, /findOneAndUpdate/);
});
