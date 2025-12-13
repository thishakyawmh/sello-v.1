import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/admin-utils";
import User from "@/models/user";

interface RouteParams {
    params: Promise<{
        userId: string;
    }>;
}

/**
 * PATCH /api/admin/users/[userId]/plan
 * Update a user's billing plan (admin only)
 */
export async function PATCH(req: NextRequest, context: RouteParams) {
    try {
        // Check admin access
        const admin = await isAdmin();
        if (!admin) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 403 }
            );
        }

        await connectDB();

        const { userId } = await context.params;
        const body = await req.json();
        const { planType, planName } = body;

        // Validate plan type
        const validPlans = ['free', 'starter', 'business', 'enterprise'];
        if (!validPlans.includes(planType)) {
            return NextResponse.json(
                { success: false, error: "Invalid plan type" },
                { status: 400 }
            );
        }

        // Find and update user
        const user = await User.findOne({ id: userId });

        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            );
        }

        // Update the plan
        user.plan = {
            type: planType,
            name: planName || planType.charAt(0).toUpperCase() + planType.slice(1),
            subscriptionId: user.plan?.subscriptionId, // Keep existing subscription ID if any
            currentPeriodEnd: user.plan?.currentPeriodEnd,
            cancelAtPeriodEnd: false,
        };

        await user.save();

        return NextResponse.json({
            success: true,
            message: `User plan updated to ${planType}`,
            data: {
                userId: user.id,
                plan: user.plan,
            }
        });

    } catch (error: any) {
        console.error("Error updating user plan:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Failed to update plan" },
            { status: 500 }
        );
    }
}

/**
 * GET /api/admin/users/[userId]/plan
 * Get a user's plan details (admin only)
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        // Check admin access
        const admin = await isAdmin();
        if (!admin) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 403 }
            );
        }

        await connectDB();

        const { userId } = await context.params;

        const user = await User.findOne({ id: userId }).select('id firstName lastName emailAddress plan').lean() as any;

        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                userId: user.id,
                name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
                email: user.emailAddress?.[0],
                plan: user.plan || { type: 'free', name: 'Free' },
            }
        });

    } catch (error: any) {
        console.error("Error fetching user plan:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Failed to fetch plan" },
            { status: 500 }
        );
    }
}
