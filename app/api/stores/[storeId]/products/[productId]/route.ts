import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import Category from "@/models/category";
import { ApiResponse, UpdateProductInput } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
        productId: string;
    }>;
}

/**
 * GET /api/stores/[storeId]/products/[productId]
 * Get a specific product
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

        const { storeId, productId } = await context.params;

        // Verify store ownership
        const store = await Store.findById(storeId);
        if (!store || store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const product = await Product.findOne({
            _id: productId,
            storeId: storeId,
        });

        if (!product) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: product,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching product:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch product",
            },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/stores/[storeId]/products/[productId]
 * Update a product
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

        const { storeId, productId } = await context.params;

        // Verify store ownership
        const store = await Store.findById(storeId);
        if (!store || store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const product = await Product.findOne({
            _id: productId,
            storeId: storeId,
        });

        if (!product) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Product not found" },
                { status: 404 }
            );
        }

        const body: UpdateProductInput = await req.json();

        // Handle category change
        const oldCategory = product.category;
        const newCategory = body.category;

        if (oldCategory !== newCategory) {
            // Decrement old category count
            if (oldCategory) {
                await Category.findByIdAndUpdate(oldCategory, {
                    $inc: { productCount: -1 },
                });
            }
            // Increment new category count
            if (newCategory) {
                await Category.findByIdAndUpdate(newCategory, {
                    $inc: { productCount: 1 },
                });
            }
        }

        // Update product
        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            { $set: body },
            { new: true, runValidators: true }
        );

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: updatedProduct,
                message: "Product updated successfully",
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error updating product:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to update product",
            },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/stores/[storeId]/products/[productId]
 * Delete a product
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

        const { storeId, productId } = await context.params;

        // Verify store ownership
        const store = await Store.findById(storeId);
        if (!store || store.sellerId !== userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const product = await Product.findOne({
            _id: productId,
            storeId: storeId,
        });

        if (!product) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Product not found" },
                { status: 404 }
            );
        }

        // Decrement category count
        if (product.category) {
            await Category.findByIdAndUpdate(product.category, {
                $inc: { productCount: -1 },
            });
        }

        // Delete product
        await Product.findByIdAndDelete(productId);

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: "Product deleted successfully",
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error deleting product:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to delete product",
            },
            { status: 500 }
        );
    }
}
