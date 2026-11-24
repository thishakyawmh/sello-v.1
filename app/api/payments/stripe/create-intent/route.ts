import { NextResponse } from "next/server";

// The former endpoint accepted a client-supplied amount and created arbitrary
// PaymentIntents. Use the order-backed checkout session flow instead.
export async function POST() {
  return NextResponse.json(
    { success: false, message: "This endpoint is disabled. Use the order-backed checkout flow." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
