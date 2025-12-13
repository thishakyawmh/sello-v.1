import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Message from "@/models/message";

export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        const messages = await Message.find({ userId })
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({
            success: true,
            data: messages
        });

    } catch (error) {
        console.error("Error fetching user messages:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
