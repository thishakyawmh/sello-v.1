import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Message from "@/models/message";
import Store from "@/models/store";

export async function POST(req: NextRequest, { params }: { params: Promise<{ messageId: string }> }) {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { messageId } = await params;
        const body = await req.json();
        const { content, role } = body;

        if (!content || !role) {
            return NextResponse.json({ success: false, error: "Missing content or role" }, { status: 400 });
        }

        await connectDB();

        const message = await Message.findById(messageId);
        if (!message) {
            return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
        }

        // Authorization Check
        if (role === 'customer') {
            // Must be the message owner
            if (message.userId !== userId) {
                return NextResponse.json({ success: false, error: "Unauthorized access to this message" }, { status: 403 });
            }
        } else if (role === 'seller') {
            // Must be the store owner
            const store = await Store.findOne({ _id: message.storeId, sellerId: userId });
            if (!store) {
                return NextResponse.json({ success: false, error: "Unauthorized: You do not own this store" }, { status: 403 });
            }
        } else {
            return NextResponse.json({ success: false, error: "Invalid role" }, { status: 400 });
        }

        // Add Reply
        const senderName = role === 'seller' ? (user.firstName || 'Seller') : (user.fullName || 'Customer');

        message.replies.push({
            senderId: userId,
            senderName,
            role,
            content,
            createdAt: new Date()
        });

        // Update status
        if (role === 'seller') {
            message.replied = true;
            // Optionally could send email notification to customer here
        } else {
            message.read = false; // Mark as unread for seller if customer replies
        }

        await message.save();

        return NextResponse.json({
            success: true,
            data: message
        });

    } catch (error) {
        console.error("Error replying to message:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
