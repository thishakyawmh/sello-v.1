import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "This email endpoint is not implemented." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
