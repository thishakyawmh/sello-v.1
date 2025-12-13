import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/product";
import Store from "@/models/store";
import { ApiResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        productId: string;
    }>;
}

/**
 * GET /api/public/product/[productId]
 * Get public product details
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        await connectDB();

        const { productId } = await context.params;

        const product = await Product.findOne({
            _id: productId,
            isActive: true,
        }).lean() as any;

        if (!product) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Product not found" },
                { status: 404 }
            );
        }

        // Get store information
        const store = await Store.findOne({
            _id: product.storeId,
            isActive: true,
        }).lean() as any;

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Increment view count
        await Product.findByIdAndUpdate(productId, {
            $inc: { viewCount: 1 },
        });

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: {
                    ...product,
                    store: {
                        name: store.name,
                        slug: store.slug,
                        contactEmail: store.contactEmail,
                        contactPhone: store.contactPhone,
                        whatsappNumber: store.whatsappNumber,
                        _id: store._id,
                    },
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching public product:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch product",
            },
            { status: 500 }
        );
    }
}
