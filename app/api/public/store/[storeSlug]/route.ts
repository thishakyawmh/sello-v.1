import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import User from "@/models/user";
import { ApiResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeSlug: string;
    }>;
}

/**
 * GET /api/public/store/[storeSlug]
 * Get public store information including seller's plan for checkout
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        await connectDB();

        const { storeSlug } = await context.params;

        const store = await Store.findOne({
            slug: storeSlug,
            isActive: true,
        }).lean() as any;

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Get product count
        const productCount = await Product.countDocuments({
            storeId: store._id.toString(),
            isActive: true,
        });

        // Get seller's plan for checkout to know delivery options
        let sellerPlan = "free";
        try {
            const seller = await User.findOne({ id: store.sellerId }).select("plan").lean() as any;
            if (seller?.plan?.type) {
                sellerPlan = seller.plan.type;
            }
        } catch (error) {
            console.error("Error fetching seller plan:", error);
        }

        // Remove sensitive seller information but keep sellerPlan for checkout
        const { sellerId, sellerEmail, ...publicStore } = store;

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: {
                    ...publicStore,
                    productCount,
                    sellerPlan, // Include for checkout to determine delivery options
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching public store:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch store",
            },
            { status: 500 }
        );
    }
}
