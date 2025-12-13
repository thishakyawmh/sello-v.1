import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Message from "@/models/message";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

/**
 * GET /api/stores/[storeId]/messages
 * Get all messages for a store
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { storeId } = await context.params;

        // Verify store ownership
        const store = await Store.findById(storeId);
        if (!store) {
            return NextResponse.json(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        if (store.sellerId !== userId) {
            // Also allow admins (check logic from admin-utils if needed, but for now simple owner check)
            return NextResponse.json(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        // Fetch messages
        const messages = await Message.find({ storeId })
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({
            success: true,
            data: messages
        });

    } catch (error: any) {
        console.error("Error fetching messages:", error);
        return NextResponse.json(
            {
                success: false,
                error: error.message || "Failed to fetch messages",
            },
            { status: 500 }
        );
    }
}
