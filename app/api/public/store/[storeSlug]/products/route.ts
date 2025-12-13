import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import { ApiResponse, PaginatedResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeSlug: string;
    }>;
}

/**
 * GET /api/public/store/[storeSlug]/products
 * Get public store products with filters and pagination
 */
export async function GET(req: NextRequest, context: RouteParams) {
    try {
        await connectDB();

        const { storeSlug } = await context.params;

        // Find store by slug
        const store = await Store.findOne({
            slug: storeSlug,
            isActive: true,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Parse query parameters
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "12");
        const category = searchParams.get("category");
        const search = searchParams.get("search");
        const featured = searchParams.get("featured");

        // Build query
        const query: any = {
            storeId: store._id.toString(),
            isActive: true,
        };

        if (category) query.category = category;
        if (featured === "true") query.isFeatured = true;
        if (search) {
            query.$text = { $search: search };
        }

        // Get total count
        const total = await Product.countDocuments(query);

        // Get products with pagination
        const products = await Product.find(query)
            .sort({ isFeatured: -1, createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        const totalPages = Math.ceil(total / limit);

        return NextResponse.json<PaginatedResponse<any>>(
            {
                success: true,
                data: products,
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
        console.error("Error fetching public products:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch products",
            },
            { status: 500 }
        );
    }
}
