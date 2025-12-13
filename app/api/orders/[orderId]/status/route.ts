import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order, { OrderStatus } from "@/models/order";
import Store from "@/models/store";
import {
    sendOrderConfirmedEmail,
    sendOrderDeclinedEmail,
    sendOrderDeliveredEmail,
    formatDeliveryAddress,
} from "@/lib/email-service";

/**
 * PATCH /api/orders/[orderId]/status
 * Update order status (approve, decline, confirm delivery, etc.)
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
    try {
        await connectDB();
        const user = await currentUser();

        if (!user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { orderId } = await params;
        const body = await req.json();
        const { status, note } = body;

        const order = await Order.findById(orderId);
        if (!order) {
            return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }

        // Verify ownership
        const store = await Store.findById(order.storeId);
        if (!store || store.sellerId !== user.id) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
        }

        const previousStatus = order.status;
        order.status = status;

        // Add to timeline
        order.timeline.push({
            status,
            date: new Date(),
            note: note || `Status changed from ${previousStatus} to ${status}`,
        });

        await order.save();

        // Prepare email data
        const customerEmail = order.customerInfo.email;
        const customerName = `${order.customerInfo.firstName} ${order.customerInfo.lastName}`;
        const deliveryAddress = formatDeliveryAddress(order.customerInfo.address || {});

        const emailData = {
            customerEmail,
            customerName,
            orderNumber: order.orderNumber,
            storeName: store.name,
            items: order.items.map((item: any) => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                variantName: item.variantName,
            })),
            total: order.pricing.total,
            currency: store.currency || "LKR",
            deliveryAddress,
            deliveryPartner: order.deliveryPartner,
            storeUrl: `${process.env.NEXT_PUBLIC_APP_URL}/store/${store.slug}`,
        };

        // Send email notification based on status change
        try {
            if (status === OrderStatus.CONFIRMED || status === "confirmed") {
                console.log(`[EMAIL] Sending order confirmation to ${customerEmail}`);
                await sendOrderConfirmedEmail(emailData);
            } else if (status === OrderStatus.DECLINED || status === "declined") {
                console.log(`[EMAIL] Sending order declined notification to ${customerEmail}`);
                await sendOrderDeclinedEmail({
                    ...emailData,
                    declineReason: note || "The seller was unable to fulfill this order.",
                });
            } else if (status === OrderStatus.DELIVERED || status === "delivered") {
                console.log(`[EMAIL] Sending order delivered notification to ${customerEmail}`);
                await sendOrderDeliveredEmail({
                    ...emailData,
                    deliveryDate: new Date().toLocaleDateString(),
                });
            }
        } catch (emailError) {
            console.error("Error sending email notification:", emailError);
            // Don't fail the request if email fails
        }

        return NextResponse.json({
            success: true,
            data: {
                _id: order._id.toString(),
                orderNumber: order.orderNumber,
                status: order.status,
                previousStatus,
            }
        });

    } catch (error) {
        console.error("Error updating order status:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
