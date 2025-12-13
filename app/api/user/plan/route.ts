import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/db";
import User from "@/models/user";

/**
 * GET /api/user/plan
 * Fetch the current user's plan information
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

        // Find or create user
        let user = await User.findOne({ id: userId });

        if (!user) {
            // Create user with default free plan
            user = await User.create({
                id: userId,
                plan: {
                    type: "free",
                    name: "Free",
                },
            });
        }

        // Ensure plan exists with defaults
        if (!user.plan || !user.plan.type) {
            user.plan = {
                type: "free",
                name: "Free",
            };
            await user.save();
        }

        return NextResponse.json({
            success: true,
            plan: {
                type: user.plan.type,
                name: user.plan.name,
                subscriptionId: user.plan.subscriptionId,
                currentPeriodEnd: user.plan.currentPeriodEnd,
                cancelAtPeriodEnd: user.plan.cancelAtPeriodEnd,
            },
        });
    } catch (error) {
        console.error("Error fetching user plan:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch user plan" },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/user/plan
 * Update user's plan (typically called by payment webhook)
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

        const body = await request.json();
        const { planType, planName, subscriptionId, currentPeriodEnd, cancelAtPeriodEnd } = body;

        if (!planType) {
            return NextResponse.json(
                { success: false, error: "Plan type is required" },
                { status: 400 }
            );
        }

        await connectDB();

        const user = await User.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    "plan.type": planType,
                    "plan.name": planName || planType.charAt(0).toUpperCase() + planType.slice(1),
                    "plan.subscriptionId": subscriptionId,
                    "plan.currentPeriodEnd": currentPeriodEnd,
                    "plan.cancelAtPeriodEnd": cancelAtPeriodEnd || false,
                },
            },
            { new: true, upsert: true }
        );

        return NextResponse.json({
            success: true,
            plan: user.plan,
        });
    } catch (error) {
        console.error("Error updating user plan:", error);
        return NextResponse.json(
            { success: false, error: "Failed to update user plan" },
            { status: 500 }
        );
    }
}
