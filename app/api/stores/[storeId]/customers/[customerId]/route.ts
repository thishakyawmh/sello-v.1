import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Customer from "@/models/customer";
import Store from "@/models/store";
import { ApiResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
        customerId: string;
    }>;
}

/**
 * GET /api/stores/[storeId]/customers/[customerId]
 * Get customer details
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

        const { storeId, customerId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const customer = await Customer.findOne({
            _id: customerId,
            storeId: storeId,
        });

        if (!customer) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Customer not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: customer },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching customer:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch customer" },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/stores/[storeId]/customers/[customerId]
 * Update customer details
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

        const { storeId, customerId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const body = await req.json();

        const customer = await Customer.findOneAndUpdate(
            { _id: customerId, storeId: storeId },
            body,
            { new: true }
        );

        if (!customer) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Customer not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: customer },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error updating customer:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to update customer" },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/stores/[storeId]/customers/[customerId]
 * Delete a customer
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

        const { storeId, customerId } = await context.params;

        // Verify store ownership
        const store = await Store.findOne({
            _id: storeId,
            userId,
        });

        if (!store) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store not found or unauthorized" },
                { status: 404 }
            );
        }

        const customer = await Customer.findOneAndDelete({
            _id: customerId,
            storeId: storeId,
        });

        if (!customer) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Customer not found" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: true, data: { message: "Customer deleted successfully" } },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error deleting customer:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to delete customer" },
            { status: 500 }
        );
    }
}
