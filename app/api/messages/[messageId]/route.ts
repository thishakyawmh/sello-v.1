import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Message from "@/models/message";
import Store from "@/models/store";

interface RouteParams {
    params: Promise<{
        messageId: string;
    }>;
}

/**
 * GET /api/messages/[messageId]
 * Get a specific message with replies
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

        const { messageId } = await context.params;

        const message = await Message.findById(messageId).lean() as any;

        if (!message) {
            return NextResponse.json(
                { success: false, error: "Message not found" },
                { status: 404 }
            );
        }

        // Verify seller owns the store
        const store = await Store.findById(message.storeId);
        if (!store || store.sellerId !== userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                ...message,
                _id: message._id.toString(),
            },
        });

    } catch (error) {
        console.error("Error fetching message:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

/**
 * PATCH /api/messages/[messageId]
 * Update message (mark as read, add reply)
 */
export async function PATCH(req: NextRequest, context: RouteParams) {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { messageId } = await context.params;
        const body = await req.json();
        const { action, content } = body;

        const message = await Message.findById(messageId);

        if (!message) {
            return NextResponse.json(
                { success: false, error: "Message not found" },
                { status: 404 }
            );
        }

        // Verify seller owns the store
        const store = await Store.findById(message.storeId);
        if (!store || store.sellerId !== userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 403 }
            );
        }

        if (action === "read") {
            // Mark as read
            message.read = true;
            await message.save();

            return NextResponse.json({
                success: true,
                message: "Message marked as read",
            });
        }

        if (action === "reply" && content) {
            // Add reply
            const senderName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Seller";

            message.replies.push({
                senderId: userId,
                senderName,
                role: "seller",
                content,
                createdAt: new Date(),
            });
            message.replied = true;
            message.read = true;
            await message.save();

            return NextResponse.json({
                success: true,
                message: "Reply sent successfully",
                data: message.replies[message.replies.length - 1],
            });
        }

        return NextResponse.json(
            { success: false, error: "Invalid action" },
            { status: 400 }
        );

    } catch (error) {
        console.error("Error updating message:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
