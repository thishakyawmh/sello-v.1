import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import PlanChangeRequest from "@/models/plan-change-request";
import User from "@/models/user";
import { getPlanById } from "@/lib/config/pricing";

/**
 * GET /api/admin/plan-requests
 * Get all plan change requests (admin only)
 */
export async function GET(request: NextRequest) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Check if user is admin
        const user = await currentUser();
        if (user?.publicMetadata?.role !== "admin") {
            return NextResponse.json(
                { success: false, error: "Admin access required" },
                { status: 403 }
            );
        }

        await connectDB();

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status") || "pending";
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");

        const query: any = {};
        if (status !== "all") {
            query.status = status;
        }

        const [requests, total] = await Promise.all([
            PlanChangeRequest.find(query)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            PlanChangeRequest.countDocuments(query)
        ]);

        // Get counts by status
        const [pendingCount, approvedCount, rejectedCount] = await Promise.all([
            PlanChangeRequest.countDocuments({ status: "pending" }),
            PlanChangeRequest.countDocuments({ status: "approved" }),
            PlanChangeRequest.countDocuments({ status: "rejected" })
        ]);

        return NextResponse.json({
            success: true,
            requests,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            counts: {
                pending: pendingCount,
                approved: approvedCount,
                rejected: rejectedCount,
                total: pendingCount + approvedCount + rejectedCount
            }
        });
    } catch (error) {
        console.error("Error fetching plan change requests:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch plan change requests" },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/admin/plan-requests
 * Approve or reject a plan change request (admin only)
 */
export async function PUT(request: NextRequest) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Check if user is admin
        const adminUser = await currentUser();
        if (adminUser?.publicMetadata?.role !== "admin") {
            return NextResponse.json(
                { success: false, error: "Admin access required" },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { requestId, action, adminNote } = body;

        if (!requestId || !["approve", "reject"].includes(action)) {
            return NextResponse.json(
                { success: false, error: "Invalid request" },
                { status: 400 }
            );
        }

        await connectDB();

        const planRequest = await PlanChangeRequest.findById(requestId);
        if (!planRequest) {
            return NextResponse.json(
                { success: false, error: "Request not found" },
                { status: 404 }
            );
        }

        if (planRequest.status !== "pending") {
            return NextResponse.json(
                { success: false, error: "Request has already been processed" },
                { status: 400 }
            );
        }

        if (action === "approve") {
            // Update the user's plan
            const planInfo = getPlanById(planRequest.requestedPlan as any);

            await User.findOneAndUpdate(
                { id: planRequest.userId },
                {
                    $set: {
                        "plan.type": planRequest.requestedPlan,
                        "plan.name": planInfo?.name || planRequest.requestedPlan,
                    }
                },
                { upsert: true }
            );

            // Update the request status
            planRequest.status = "approved";
            planRequest.approvedBy = userId;
            planRequest.approvedAt = new Date();
            planRequest.adminNote = adminNote || "";
            await planRequest.save();

            return NextResponse.json({
                success: true,
                message: `Plan change approved. User upgraded to ${planRequest.requestedPlan} plan.`,
                revenue: planRequest.planPrice
            });
        } else {
            // Reject the request
            planRequest.status = "rejected";
            planRequest.rejectedBy = userId;
            planRequest.rejectedAt = new Date();
            planRequest.adminNote = adminNote || "";
            await planRequest.save();

            return NextResponse.json({
                success: true,
                message: "Plan change request rejected."
            });
        }
    } catch (error) {
        console.error("Error processing plan change request:", error);
        return NextResponse.json(
            { success: false, error: "Failed to process plan change request" },
            { status: 500 }
        );
    }
}
