import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Message from "@/models/message";
import Store from "@/models/store";

/**
 * POST /api/messages
 * Create a new message from customer to seller
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { storeId, productId, productName, customerName, customerEmail, content, userId } = body;

        if (!storeId || !productId || !productName || !customerName || !customerEmail || !content) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        await connectDB();

        // Verify store exists
        const store = await Store.findById(storeId);
        if (!store) {
            return NextResponse.json(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        const message = await Message.create({
            storeId,
            productId,
            productName,
            customerName,
            customerEmail,
            userId,
            content
        });

        return NextResponse.json({
            success: true,
            data: message
        });

    } catch (error) {
        console.error("Error sending message:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

/**
 * GET /api/messages
 * Get all messages for seller's stores (with polling support)
 * Query params: storeId (optional), unreadOnly, since (timestamp for polling)
 */
export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { searchParams } = new URL(req.url);
        const storeId = searchParams.get("storeId");
        const unreadOnly = searchParams.get("unreadOnly") === "true";
        const since = searchParams.get("since"); // ISO timestamp for polling

        // Get all stores owned by this seller
        const sellerStores = await Store.find({ sellerId: userId }).select("_id").lean();
        const storeIds = sellerStores.map((s: any) => s._id.toString());

        if (storeIds.length === 0) {
            return NextResponse.json({
                success: true,
                data: [],
                unreadCount: 0,
            });
        }

        // Build query
        const query: any = {};

        if (storeId && storeIds.includes(storeId)) {
            query.storeId = storeId;
        } else {
            query.storeId = { $in: storeIds };
        }

        if (unreadOnly) {
            query.read = false;
        }

        // For polling - only get messages since timestamp
        if (since) {
            query.updatedAt = { $gt: new Date(since) };
        }

        const messages = await Message.find(query)
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        // Get unread count
        const unreadCount = await Message.countDocuments({
            storeId: { $in: storeIds },
            read: false,
        });

        return NextResponse.json({
            success: true,
            data: messages.map((m: any) => ({
                ...m,
                _id: m._id.toString(),
            })),
            unreadCount,
            timestamp: new Date().toISOString(), // For next poll
        });

    } catch (error) {
        console.error("Error fetching messages:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
