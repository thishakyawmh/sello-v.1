import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed. Use the one-time protected POST bootstrap." },
    { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!expectedSecret || expectedSecret.length < 32) {
    return NextResponse.json(
      { success: false, error: "Admin bootstrap is not configured." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const providedSecret = request.headers.get("x-admin-bootstrap-secret") || "";
  const expected = Buffer.from(expectedSecret);
  const provided = Buffer.from(providedSecret);
  const secretMatches = provided.length === expected.length && timingSafeEqual(provided, expected);

  if (!secretMatches) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Sign in with the intended Clerk account before bootstrapping." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress;
  if (!user || !email) {
    return NextResponse.json(
      { success: false, error: "A verified Clerk user with an email address is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    await connectDB();

    const existingAdmin = await User.exists({
      $or: [{ isAdmin: true }, { role: "admin" }],
    });

    if (existingAdmin) {
      return NextResponse.json(
        { success: false, error: "An administrator already exists. Bootstrap is one-time only." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    await User.findOneAndUpdate(
      { id: userId },
      {
        $set: {
          id: userId,
          emailAddress: [email],
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          picture: user.imageUrl || "",
          role: "admin",
          isAdmin: true,
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json(
      { success: true, message: "Initial administrator created. Remove ADMIN_BOOTSTRAP_SECRET from deployment settings now." },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Initial admin bootstrap failed:", error);
    return NextResponse.json(
      { success: false, error: "Unable to complete initial admin setup." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
