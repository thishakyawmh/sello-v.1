import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function POST(request: NextRequest) {
    try {
        await requireAdmin();
        const body = await request.json();
        const { action, userIds } = body;

        if (!action || !userIds || !Array.isArray(userIds)) {
            return NextResponse.json(
                { error: 'Invalid request. Provide action and userIds array' },
                { status: 400 }
            );
        }

        await connectDB();

        let result;

        switch (action) {
            case 'make_admin':
                result = await User.updateMany(
                    { id: { $in: userIds } },
                    { $set: { role: 'admin', isAdmin: true } }
                );
                break;

            case 'make_seller':
                result = await User.updateMany(
                    { id: { $in: userIds } },
                    { $set: { role: 'seller', isAdmin: false } }
                );
                break;

            case 'make_customer':
                result = await User.updateMany(
                    { id: { $in: userIds } },
                    { $set: { role: 'customer', isAdmin: false } }
                );
                break;

            case 'delete':
                result = await User.deleteMany({ id: { $in: userIds } });
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid action' },
                    { status: 400 }
                );
        }

        return NextResponse.json({
            success: true,
            modified: (result as any).modifiedCount || (result as any).deletedCount || 0,
            message: `Successfully processed ${userIds.length} users`
        });
    } catch (error: any) {
        console.error('Error in bulk user operations:', error);
        return NextResponse.json(
            { error: error.message || 'Bulk operation failed' },
            { status: 500 }
        );
    }
}
