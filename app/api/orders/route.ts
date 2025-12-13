import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";

/**
 * GET /api/orders
 * Get all orders for the authenticated seller across all their stores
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

        // Get all stores owned by this seller
        const stores = await Store.find({ sellerId: userId }).select("_id name").lean();
        const storeIds = stores.map((store: any) => store._id);
        const storeMap = new Map(stores.map((store: any) => [store._id.toString(), store.name]));

        if (storeIds.length === 0) {
            return NextResponse.json({
                success: true,
                data: [],
            });
        }

        // Get all orders for these stores
        const orders = await Order.find({
            storeId: { $in: storeIds },
        })
            .sort({ createdAt: -1 })
            .lean();

        // Map orders with store names
        const ordersWithStoreNames = orders.map((order: any) => ({
            ...order,
            _id: order._id.toString(),
            storeId: order.storeId.toString(),
            storeName: storeMap.get(order.storeId.toString()) || "Unknown Store",
            createdAt: order.createdAt.toISOString(),
            updatedAt: order.updatedAt.toISOString(),
        }));

        return NextResponse.json({
            success: true,
            data: ordersWithStoreNames,
        });
    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch orders" },
            { status: 500 }
        );
    }
}
