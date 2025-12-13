import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Customer from "@/models/customer";
import Store from "@/models/store";
import { ApiResponse, PaginatedResponse } from "@/types";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

/**
 * POST /api/stores/[storeId]/customers
 * Create a new customer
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

        // Check if customer already exists (by email or phone)
        const existingCustomer = await Customer.findOne({
            storeId: storeId,
            $or: [
                { email: body.email },
                { phone: body.phone }
            ]
        });

        if (existingCustomer) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Customer with this email or phone already exists" },
                { status: 400 }
            );
        }

        const customer = await Customer.create({
            ...body,
            storeId: storeId,
        });

        return NextResponse.json<ApiResponse>(
            { success: true, data: customer },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Error creating customer:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to create customer" },
            { status: 500 }
        );
    }
}

/**
 * GET /api/stores/[storeId]/customers
 * List customers with pagination and search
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
            userId,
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
        const search = searchParams.get("search");
        const sort = searchParams.get("sort") || "createdAt"; // createdAt, totalSpent, totalOrders

        // Build query
        const query: any = { storeId: storeId };

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
            ];
        }

        // Determine sort order
        let sortOptions: any = { createdAt: -1 };
        if (sort === "totalSpent") sortOptions = { totalSpent: -1 };
        if (sort === "totalOrders") sortOptions = { totalOrders: -1 };
        if (sort === "name") sortOptions = { firstName: 1 };

        // Get total count
        const total = await Customer.countDocuments(query);

        // Get customers
        const customers = await Customer.find(query)
            .sort(sortOptions)
            .skip((page - 1) * limit)
            .limit(limit);

        const totalPages = Math.ceil(total / limit);

        return NextResponse.json<PaginatedResponse<any>>(
            {
                success: true,
                data: customers,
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
        console.error("Error fetching customers:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch customers" },
            { status: 500 }
        );
    }
}
