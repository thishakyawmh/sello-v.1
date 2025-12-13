import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order, { PaymentStatus, OrderStatus } from "@/models/order";
import Store from "@/models/store";
import Cart from "@/models/cart";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { orderId, paymentMethod } = body;

        await connectDB();

        const order = await Order.findById(orderId);
        if (!order) {
            return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }

        if (order.paymentStatus === PaymentStatus.PAID) {
            return NextResponse.json({ success: false, error: "Order already paid" }, { status: 400 });
        }

        // Update Order
        order.paymentStatus = PaymentStatus.PAID;
        order.status = OrderStatus.PROCESSING;
        order.paymentMethod = paymentMethod;
        await order.save();

        // Retrieve Store to construct redirect URL (slug needed)
        const store = await Store.findById(order.storeId);

        // Setup Redirect URL
        // app/[locale]/store/[storeSlug]/order-success/[orderId]
        const redirectUrl = `/store/${store.slug}/order-success/${orderId}`;

        // Clear Cart for this store
        if (order.userId) {
            const cart = await Cart.findOne({ userId: order.userId });
            if (cart) {
                // Filter OUT items belonging to this store
                cart.items = cart.items.filter((item: any) => item.storeId.toString() !== order.storeId.toString());
                await cart.save();
            }
        }

        return NextResponse.json({
            success: true,
            redirectUrl
        });

    } catch (error) {
        console.error("Error executing payment:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
