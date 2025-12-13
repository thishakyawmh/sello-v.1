import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { generateAIContent, AIGenerationType } from "@/lib/ai";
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
        const { type, context } = body;

        if (!type || !context) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Missing type or context" },
                { status: 400 }
            );
        }

        const content = await generateAIContent(type as AIGenerationType, context);

        return NextResponse.json<ApiResponse>(
            { success: true, data: { content } },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("AI API Error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: error.message || "Failed to generate content" },
            { status: 500 }
        );
    }
}
