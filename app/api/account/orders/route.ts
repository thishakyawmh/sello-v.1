import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";

export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        // Get orders for this user
        // Note: Sort by newest first
        const orders = await Order.find({ userId })
            .sort({ createdAt: -1 })
            .populate("storeId", "name slug") // Populate store details if needed
            .lean();

        return NextResponse.json({
            success: true,
            data: orders
        });

    } catch (error) {
        console.error("Error fetching user orders:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
