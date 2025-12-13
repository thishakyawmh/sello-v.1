import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import Order from "@/models/order";
import { ApiResponse, UpdateStoreInput } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

/**
 * GET /api/stores/[storeId]
 * Get a specific store by ID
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
        const store = await Store.findById(storeId);

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Verify ownership
        if (store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        // Get store stats
        const [productCount, orderCount, orders] = await Promise.all([
            Product.countDocuments({ storeId }),
            Order.countDocuments({ storeId }),
            Order.find({ storeId, paymentStatus: "paid" }),
        ]);

        const totalRevenue = orders.reduce((sum, order) => sum + (order.pricing?.total || 0), 0);

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: {
                    ...store.toObject(),
                    stats: {
                        productCount,
                        orderCount,
                        totalRevenue,
                    },
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching store:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch store",
            },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/stores/[storeId]
 * Update a store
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

        const { storeId } = await context.params;
        const store = await Store.findById(storeId);

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Verify ownership
        if (store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const body: UpdateStoreInput = await req.json();

        // If slug is being updated, check availability
        if (body.slug && body.slug !== store.slug) {
            const existingStore = await Store.findOne({ slug: body.slug });
            if (existingStore) {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: "Store slug already exists" },
                    { status: 409 }
                );
            }
        }

        // Update store
        const updatedStore = await Store.findByIdAndUpdate(
            storeId,
            { $set: body },
            { new: true, runValidators: true }
        );

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: updatedStore,
                message: "Store updated successfully",
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error updating store:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to update store",
            },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/stores/[storeId]
 * Delete a store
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

        const { storeId } = await context.params;
        const store = await Store.findById(storeId);

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Verify ownership
        if (store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        // Delete store and all associated data
        await Promise.all([
            Store.findByIdAndDelete(storeId),
            Product.deleteMany({ storeId }),
            // Note: Consider soft-deleting orders instead for record-keeping
            // Order.deleteMany({ storeId }),
        ]);

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: "Store deleted successfully",
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error deleting store:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to delete store",
            },
            { status: 500 }
        );
    }
}
