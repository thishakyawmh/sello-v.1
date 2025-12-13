import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import PlanChangeRequest from "@/models/plan-change-request";
import { getPlanById } from "@/lib/config/pricing";

/**
 * POST /api/plan-change-request
 * Create a new plan change request
 */
export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        const user = await currentUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { currentPlan, requestedPlan, type, paymentDetails } = body;

        // Validate required fields
        if (!currentPlan || !requestedPlan || !type || !paymentDetails) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Get plan price
        const planInfo = getPlanById(requestedPlan);
        const planPrice = planInfo?.price || 0;

        await connectDB();

        // Check if user already has a pending request
        const existingRequest = await PlanChangeRequest.findOne({
            userId,
            status: "pending"
        });

        if (existingRequest) {
            return NextResponse.json(
                { success: false, error: "You already have a pending plan change request. Please wait for admin approval." },
                { status: 400 }
            );
        }

        // Create the plan change request
        const planChangeRequest = await PlanChangeRequest.create({
            userId,
            userEmail: user.primaryEmailAddress?.emailAddress || "",
            userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Unknown",
            currentPlan,
            requestedPlan,
            type,
            planPrice,
            paymentDetails: {
                cardLast4: paymentDetails.cardLast4,
                cardBrand: paymentDetails.cardBrand,
                paymentMethod: "card"
            },
            status: "pending"
        });

        return NextResponse.json({
            success: true,
            message: "Plan change request submitted successfully. An admin will review your request shortly.",
            requestId: planChangeRequest._id
        });
    } catch (error) {
        console.error("Error creating plan change request:", error);
        return NextResponse.json(
            { success: false, error: "Failed to create plan change request" },
            { status: 500 }
        );
    }
}

/**
 * GET /api/plan-change-request
 * Get user's plan change requests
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

        await connectDB();

        const requests = await PlanChangeRequest.find({ userId })
            .sort({ createdAt: -1 })
            .limit(10);

        return NextResponse.json({
            success: true,
            requests
        });
    } catch (error) {
        console.error("Error fetching plan change requests:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch plan change requests" },
            { status: 500 }
        );
    }
}
