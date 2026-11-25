import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import PlanChangeRequest from "@/models/plan-change-request";
import User from "@/models/user";
import { getPlanById, type PlanType } from "@/lib/config/pricing";
import { isAdmin } from "@/lib/admin-utils";

const noStore = { "Cache-Control": "no-store" };
const allowedStatuses = new Set(["pending", "approved", "rejected", "all"]);

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401, headers: noStore });
    }

    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, error: "Admin access required" }, { status: 403, headers: noStore });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "pending";
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    if (!allowedStatuses.has(status)) {
      return NextResponse.json({ success: false, error: "Invalid status filter" }, { status: 400, headers: noStore });
    }
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return NextResponse.json({ success: false, error: "Invalid pagination values" }, { status: 400, headers: noStore });
    }

    await connectDB();

    const query: Record<string, string> = {};
    if (status !== "all") query.status = status;

    const [requests, total] = await Promise.all([
      PlanChangeRequest.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      PlanChangeRequest.countDocuments(query),
    ]);

    const [pendingCount, approvedCount, rejectedCount] = await Promise.all([
      PlanChangeRequest.countDocuments({ status: "pending" }),
      PlanChangeRequest.countDocuments({ status: "approved" }),
      PlanChangeRequest.countDocuments({ status: "rejected" }),
    ]);

    return NextResponse.json({
      success: true,
      requests,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        total: pendingCount + approvedCount + rejectedCount,
      },
    }, { headers: noStore });
  } catch (error) {
    console.error("Error fetching plan change requests:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch plan change requests" },
      { status: 500, headers: noStore }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401, headers: noStore });
    }

    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, error: "Admin access required" }, { status: 403, headers: noStore });
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8 * 1024) {
      return NextResponse.json({ success: false, error: "Request body is too large" }, { status: 413, headers: noStore });
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON request" }, { status: 400, headers: noStore });
    }

    if (!body || typeof body !== "object" || !("requestId" in body) || typeof body.requestId !== "string" ||
        !mongoose.Types.ObjectId.isValid(body.requestId) || !("action" in body) ||
        !["approve", "reject"].includes(String(body.action))) {
      return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400, headers: noStore });
    }

    const adminNote = "adminNote" in body && typeof body.adminNote === "string" ? body.adminNote.trim() : "";
    if (adminNote.length > 500) {
      return NextResponse.json({ success: false, error: "Admin note must be 500 characters or fewer" }, { status: 400, headers: noStore });
    }

    await connectDB();

    const planRequest = await PlanChangeRequest.findById(body.requestId);
    if (!planRequest) {
      return NextResponse.json({ success: false, error: "Request not found" }, { status: 404, headers: noStore });
    }
    if (planRequest.status !== "pending") {
      return NextResponse.json({ success: false, error: "Request has already been processed" }, { status: 409, headers: noStore });
    }

    const action = String(body.action);
    if (action === "approve") {
      const planInfo = getPlanById(String(planRequest.requestedPlan) as PlanType);
      if (!planInfo) {
        return NextResponse.json({ success: false, error: "Requested plan is invalid" }, { status: 400, headers: noStore });
      }

      const updatedUser = await User.findOneAndUpdate(
        { id: planRequest.userId },
        { $set: { "plan.type": planRequest.requestedPlan, "plan.name": planInfo.name } },
        { new: true }
      );
      if (!updatedUser) {
        return NextResponse.json({ success: false, error: "Requested user was not found" }, { status: 404, headers: noStore });
      }
    }

    const updatedRequest = await PlanChangeRequest.findOneAndUpdate(
      { _id: body.requestId, status: "pending" },
      {
        $set: action === "approve"
          ? { status: "approved", approvedBy: userId, approvedAt: new Date(), adminNote }
          : { status: "rejected", rejectedBy: userId, rejectedAt: new Date(), adminNote },
      },
      { new: true }
    );

    if (!updatedRequest) {
      return NextResponse.json({ success: false, error: "Request has already been processed" }, { status: 409, headers: noStore });
    }

    return NextResponse.json({
      success: true,
      message: action === "approve"
        ? `Plan change approved. User upgraded to ${updatedRequest.requestedPlan} plan.`
        : "Plan change request rejected.",
      ...(action === "approve" ? { revenue: updatedRequest.planPrice } : {}),
    }, { headers: noStore });
  } catch (error) {
    console.error("Error processing plan change request:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process plan change request" },
      { status: 500, headers: noStore }
    );
  }
}
