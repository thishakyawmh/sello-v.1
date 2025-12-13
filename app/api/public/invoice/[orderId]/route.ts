import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";
import { ApiResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        orderId: string;
    }>;
}

/**
 * GET /api/public/invoice/[orderId]
 * Get public invoice details
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        await connectDB();

        const { orderId } = await context.params;
        const order = await Order.findById(orderId).lean();

        if (!order) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Order not found" },
                { status: 404 }
            );
        }

        // Get store details for the invoice header
        const store = await Store.findById(order.storeId).select("name email phone address logo currency").lean();

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: {
                    ...order,
                    store,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching invoice:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch invoice" },
            { status: 500 }
        );
    }
}
