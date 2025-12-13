import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";
import Product from "@/models/product";
import Customer from "@/models/customer";
import { ApiResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
        orderId: string;
    }>;
}

/**
 * GET /api/stores/[storeId]/orders/[orderId]
 * Get order details
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { storeId, orderId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const order = await Order.findOne({
            _id: orderId,
            storeId: storeId,
        });

        if (!order) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Order not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: order },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching order:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch order" },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/stores/[storeId]/orders/[orderId]
 * Update order status/details
 */
export async function PUT(req: NextRequest, context: RouteParams) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { storeId, orderId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const body = await req.json();
        const order = await Order.findOne({
            _id: orderId,
            storeId: storeId,
        });

        if (!order) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Order not found" },
                { status: 404 }
            );
        }

        // Handle status updates and timeline
        if (body.status && body.status !== order.status) {
            order.timeline.push({
                status: body.status,
                date: new Date(),
                note: `Status updated to ${body.status}`,
            });
        }

        // Update fields
        if (body.status) order.status = body.status;
        if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
        if (body.notes) order.notes = body.notes;

        await order.save();

        // Update customer stats if payment becomes paid
        if (
            body.paymentStatus === "paid" &&
            order.paymentStatus !== "paid" &&
            order.customerId
        ) {
            // Logic to update customer total spent is already handled in creation, 
            // but we might want to refine it to only count PAID orders.
            // For now, we count all orders.
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: order },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error updating order:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to update order" },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/stores/[storeId]/orders/[orderId]
 * Delete an order
 */
export async function DELETE(req: NextRequest, context: RouteParams) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { storeId, orderId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const order = await Order.findOne({
            _id: orderId,
            storeId: storeId,
        });

        if (!order) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Order not found" },
                { status: 404 }
            );
        }

        // Restore inventory if needed
        // This is complex because we need to know if we should restore.
        // Generally, if an order is cancelled or deleted, we should restore stock.
        // For now, let's just delete the order record.

        await Order.findByIdAndDelete(orderId);

        // Update customer stats
        if (order.customerId) {
            await Customer.findByIdAndUpdate(order.customerId, {
                $inc: { totalOrders: -1, totalSpent: -order.pricing.total },
            });
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: { message: "Order deleted successfully" } },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error deleting order:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to delete order" },
            { status: 500 }
        );
    }
}
