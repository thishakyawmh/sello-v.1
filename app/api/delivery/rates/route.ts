import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { deliveryService } from "@/lib/delivery/mock-provider";
import { ApiResponse } from "@/types";

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { weight, city } = body;

        if (!weight || !city) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Missing weight or city" },
                { status: 400 }
            );
        }

        const rates = await deliveryService.calculateRate(Number(weight), city);

        return NextResponse.json<ApiResponse>(
            { success: true, data: rates },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Delivery API Error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to fetch rates" },
            { status: 500 }
        );
    }
}
