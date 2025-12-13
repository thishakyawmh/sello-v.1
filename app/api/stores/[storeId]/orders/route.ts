import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";
import Customer from "@/models/customer";
import Product from "@/models/product";
import { ApiResponse, PaginatedResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

/**
 * POST /api/stores/[storeId]/orders
 * Create a new order
 */
export async function POST(req: NextRequest, context: RouteParams) {
    try {
        // Note: This endpoint might be called by the public storefront (no auth) or the seller (auth)
        // For now, we'll assume it's protected if it's a manual order creation, 
        // but we need to handle public orders too.
        // Let's check for auth, but allow public if it's a specific "public" flag or if we separate endpoints.
        // For simplicity, let's assume this is the SELLER creating a manual order for now.
        // Public orders should probably go to /api/public/store/[storeSlug]/orders

        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const { storeId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            sellerId: userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const body = await req.json();

        // Validate products and check stock
        let subtotal = 0;
        const items = [];

        for (const item of body.items) {
            const product = await Product.findOne({
                _id: item.productId,
                storeId: storeId,
            });

            if (!product) {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: `Product not found: ${item.productId}` },
                    { status: 400 }
                );
            }

            if (product.trackInventory && product.stock < item.quantity) {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: `Insufficient stock for product: ${product.name}` },
                    { status: 400 }
                );
            }

            // Update stock if tracking is enabled
            if (product.trackInventory) {
                await Product.findByIdAndUpdate(product._id, {
                    $inc: { stock: -item.quantity },
                });
            }

            items.push({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                image: product.images[0],
                sku: product.sku,
            });

            subtotal += product.price * item.quantity;
        }

        // Calculate totals
        const discount = body.discount || 0;
        const shipping = body.shipping || 0;
        const tax = body.tax || 0;
        const total = subtotal - discount + shipping + tax;

        // Create order
        const order = await Order.create({
            storeId: storeId,
            customerId: body.customerId,
            customerInfo: body.customerInfo,
            items,
            pricing: {
                subtotal,
                discount,
                shipping,
                tax,
                total,
            },
            status: body.status || "pending",
            paymentStatus: body.paymentStatus || "pending",
            paymentMethod: body.paymentMethod || "manual",
            notes: body.notes,
            tags: body.tags,
            timeline: [
                {
                    status: "created",
                    date: new Date(),
                    note: "Order created manually",
                },
            ],
        });

        // Update customer stats if customerId is present
        if (body.customerId) {
            await Customer.findByIdAndUpdate(body.customerId, {
                $inc: { totalOrders: 1, totalSpent: total },
                $set: { lastOrderDate: new Date() },
            });
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: order },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Error creating order:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to create order" },
            { status: 500 }
        );
    }
}

/**
 * GET /api/stores/[storeId]/orders
 * List orders with filters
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

        const { storeId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            sellerId: userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        // Parse query parameters
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const status = searchParams.get("status");
        const paymentStatus = searchParams.get("paymentStatus");
        const customerId = searchParams.get("customerId");
        const search = searchParams.get("search");

        // Build query
        const query: any = { storeId: storeId };

        if (status) query.status = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;
        if (customerId) query.customerId = customerId;

        if (search) {
            query.$or = [
                { orderNumber: { $regex: search, $options: "i" } },
                { "customerInfo.firstName": { $regex: search, $options: "i" } },
                { "customerInfo.lastName": { $regex: search, $options: "i" } },
                { "customerInfo.email": { $regex: search, $options: "i" } },
            ];
        }

        // Get total count
        const total = await Order.countDocuments(query);

        // Get orders
        const orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const totalPages = Math.ceil(total / limit);

        return NextResponse.json<PaginatedResponse<any>>(
            {
                success: true,
                data: orders,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages,
                    hasMore: page < totalPages,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching orders:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch orders" },
            { status: 500 }
        );
    }
}
