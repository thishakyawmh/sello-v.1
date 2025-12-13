import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order, { IOrder, OrderStatus } from "@/models/order";
import Customer from "@/models/customer";
import Store from "@/models/store";
import User from "@/models/user";
import { hasOrderManagement } from "@/lib/config/pricing";

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, error: "Please log in to checkout" },
                { status: 401 }
            );
        }

        // Check if user is a seller - sellers cannot place orders
        const user = await currentUser();
        const userRole = user?.publicMetadata?.role as string;
        if (userRole === "seller") {
            return NextResponse.json(
                {
                    success: false,
                    error: "Seller accounts cannot place orders. Please use a customer account to shop."
                },
                { status: 403 }
            );
        }

        const body = await req.json();
        const { storeId, items, customerInfo, pricing, deliveryPartner } = body;

        // Validation
        if (!storeId || !items || items.length === 0 || !customerInfo) {
            return NextResponse.json(
                { success: false, error: "Missing required checkout data" },
                { status: 400 }
            );
        }

        await connectDB();

        // Fetch store and seller's plan to determine order flow
        const store = await Store.findById(storeId).select("sellerId slug").lean() as any;
        if (!store) {
            return NextResponse.json(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Get seller's plan to determine order status
        let sellerPlanType = "free";
        try {
            const seller = await User.findOne({ id: store.sellerId }).select("plan").lean() as any;
            if (seller?.plan?.type) {
                sellerPlanType = seller.plan.type;
            }
        } catch (error) {
            console.error("Error fetching seller plan:", error);
        }

        // Business/Enterprise plans use approval workflow, Free/Starter use WhatsApp (shouldn't reach here)
        const useApprovalWorkflow = hasOrderManagement(sellerPlanType as any);

        // Find or Create Customer
        let customer = await Customer.findOne({
            storeId,
            email: customerInfo.email
        });

        if (customer) {
            await Customer.findByIdAndUpdate(customer._id, {
                $inc: { totalOrders: 1, totalSpent: pricing.total },
                $set: {
                    lastOrderDate: new Date(),
                    firstName: customerInfo.firstName,
                    lastName: customerInfo.lastName,
                    phone: customerInfo.phone,
                    address: customerInfo.address
                }
            });
        } else {
            customer = await Customer.create({
                storeId,
                firstName: customerInfo.firstName,
                lastName: customerInfo.lastName,
                email: customerInfo.email,
                phone: customerInfo.phone,
                address: customerInfo.address,
                totalOrders: 1,
                totalSpent: pricing.total,
                lastOrderDate: new Date()
            });
        }

        // For Business plan, no platform fee (subscription model)
        // For Enterprise with delivery integration, could have different fees
        const platformFee = 0; // No commission for subscription plans
        const netAmount = pricing.total;

        // Create Order
        const order = await Order.create({
            storeId,
            userId,
            customerId: customer._id,
            items: items.map((item: any) => ({
                productId: item.productId,
                variantId: item.variantId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image
            })),
            customerInfo,
            pricing: {
                ...pricing,
                platformFee,
                netAmount
            },
            deliveryPartner: deliveryPartner || "Manual (Seller Managed)",
            // For Business/Enterprise: order needs approval
            // Status: pending_approval means waiting for seller to approve
            status: useApprovalWorkflow ? OrderStatus.PENDING_APPROVAL : OrderStatus.PENDING,
            paymentStatus: "pending", // Will be marked paid on delivery
            paymentMethod: "cod", // Cash on Delivery for Business plan
            timeline: [{
                status: useApprovalWorkflow ? "pending_approval" : "pending",
                date: new Date(),
                note: useApprovalWorkflow
                    ? "Order placed - awaiting seller approval"
                    : "Order placed"
            }]
        }) as IOrder;

        return NextResponse.json({
            success: true,
            orderId: order._id.toString(),
            orderNumber: order.orderNumber,
            paymentUrl: `/store/${store.slug}/order-success?order=${order._id}`,
        });

    } catch (error) {
        console.error("Error creating checkout session:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
