import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import { ApiResponse } from "@/types";

/**
 * GET /api/stores/check-slug?slug=example-store
 * Check if a store slug is available
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const slug = searchParams.get("slug");

        if (!slug) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Slug parameter is required" },
                { status: 400 }
            );
        }

        // Validate slug format
        const slugRegex = /^[a-z0-9-]+$/;
        if (!slugRegex.test(slug)) {
            return NextResponse.json<ApiResponse>(
                {
                    success: false,
                    error: "Invalid slug format. Use only lowercase letters, numbers, and hyphens.",
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Check if slug exists
        const existingStore = await Store.findOne({ slug });

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                data: {
                    available: !existingStore,
                    slug,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Error checking slug:", error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                error: error.message || "Failed to check slug availability",
            },
            { status: 500 }
        );
    }
}
