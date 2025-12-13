import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import connectDB from "@/lib/db";
import User from "@/models/user";

interface RouteParams {
    params: Promise<{
        userId: string;
    }>;
}

export async function GET(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        await requireAdmin();
        const { userId } = await params;

        await connectDB();

        const user = await User.findOne({ id: userId }).lean();

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(user);
    } catch (error: any) {
        console.error('Error fetching user:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch user' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        await requireAdmin();
        const { userId } = await params;
        const body = await request.json();

        await connectDB();

        const updateData: any = {};

        if (body.role) {
            updateData.role = body.role;
            updateData.isAdmin = body.role === 'admin';
        }

        if (body.credits !== undefined) {
            updateData.credits = body.credits;
        }

        const user = await User.findOneAndUpdate(
            { id: userId },
            { $set: updateData },
            { new: true }
        ).lean();

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, user });
    } catch (error: any) {
        console.error('Error updating user:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update user' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        await requireAdmin();
        const { userId } = await params;

        await connectDB();

        const user = await User.findOneAndDelete({ id: userId });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting user:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete user' },
            { status: 500 }
        );
    }
}
