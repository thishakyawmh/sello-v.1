import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import { CreateStoreInput, ApiResponse } from "@/types";

/**
 * POST /api/stores
 * Create a new store
 */
export async function POST(req: NextRequest) {
    try {
        // Authenticate user
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Connect to database
        await connectDB();

        // Parse request body
        const body: CreateStoreInput = await req.json();

        // Validate required fields
        if (!body.name || !body.description || !body.slug) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Missing required fields: name, description, slug" },
                { status: 400 }
            );
        }

        // Check if slug already exists
        const existingStore = await Store.findOne({ slug: body.slug });
        if (existingStore) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Store slug already exists. Please choose a different one." },
                { status: 409 }
            );
        }

        // Get user email from Clerk
        const user = await currentUser();
        const userEmail = user?.emailAddresses?.[0]?.emailAddress || "";

        // Create new store
        const store = await Store.create({
            ...body,
            sellerId: userId,
            sellerEmail: userEmail,
            isActive: true,
        });

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: store,
                message: "Store created successfully",
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Error creating store:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to create store",
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/stores
 * Get all stores for the authenticated user
 */
export async function GET(req: NextRequest) {
    try {
        // Authenticate user
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Connect to database
        await connectDB();

        // Get user's stores
        const stores = await Store.find({ sellerId: userId }).sort({ createdAt: -1 });

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: stores,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error fetching stores:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to fetch stores",
            },
            { status: 500 }
        );
    }
}
