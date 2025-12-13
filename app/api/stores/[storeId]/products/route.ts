import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import Category from "@/models/category";
import { ApiResponse, CreateProductInput, PaginatedResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

/**
 * POST /api/stores/[storeId]/products
 * Create a new product
 */
export async function POST(req: NextRequest, context: RouteParams) {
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
        const store = await Store.findById(storeId);
        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        if (store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const body: CreateProductInput = await req.json();

        // Validate required fields
        if (!body.name || !body.description || body.price === undefined) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Missing required fields: name, description, price" },
                { status: 400 }
            );
        }

        // Create product
        const product = await Product.create({
            ...body,
            storeId: storeId,
            isActive: body.isActive !== undefined ? body.isActive : true,
        });

        // Update category product count if category is assigned
        if (body.category) {
            await Category.findByIdAndUpdate(body.category, {
                $inc: { productCount: 1 },
            });
        }

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: product,
                message: "Product created successfully",
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Error creating product:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to create product",
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/stores/[storeId]/products
 * Get all products for a store with filters and pagination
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
        const store = await Store.findById(storeId);
        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        if (store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        // Parse query parameters
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const category = searchParams.get("category");
        const isActive = searchParams.get("isActive");
        const isFeatured = searchParams.get("isFeatured");
        const search = searchParams.get("search");

        // Build query
        const query: any = { storeId: storeId };

        if (category) query.category = category;
        if (isActive !== null) query.isActive = isActive === "true";
        if (isFeatured !== null) query.isFeatured = isFeatured === "true";
        if (search) {
            query.$text = { $search: search };
        }

        // Get total count
        const total = await Product.countDocuments(query);

        // Get products with pagination
        const products = await Product.find(query)
            .sort({ createdAt: -1 })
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
        console.error("Error fetching products:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch products",
            },
            { status: 500 }
        );
    }
}
