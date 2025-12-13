import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { connectDB } from "@/lib/db";
import Store, { IStore } from "@/models/store";
import Product from "@/models/product";
import Order from "@/models/order";

interface RouteParams {
    params: Promise<{
        storeId: string;
    }>;
}

export async function GET(
    request: NextRequest,
    { params }: RouteParams
) {
    try {
        await requireAdmin();
        const { storeId } = await params;

        await connectDB();

        const store = await Store.findById(storeId).lean() as IStore | null;

        if (!store) {
            return NextResponse.json(
                { error: 'Store not found' },
                { status: 404 }
            );
        }

        // Get counts
        const [productCount, orderCount, orders] = await Promise.all([
            Product.countDocuments({ storeId: store._id }),
            Order.countDocuments({ storeId: store._id }),
            Order.find({ storeId: store._id, paymentStatus: 'paid' }).lean()
        ]);

        const revenue = orders.reduce((sum, order) => sum + (order.pricing?.total || 0), 0);

        return NextResponse.json({
            ...store,
            productCount,
            orderCount,
            revenue
        });
    } catch (error: any) {
        console.error('Error fetching store:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch store' },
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
        const { storeId } = await params;
        const body = await request.json();

        await connectDB();

        const updateData: any = {};

        if (body.isActive !== undefined) {
            updateData.isActive = body.isActive;
        }

        if (body.name) updateData.name = body.name;
        if (body.description) updateData.description = body.description;

        const store = await Store.findByIdAndUpdate(
            storeId,
            { $set: updateData },
            { new: true }
        ).lean();

        if (!store) {
            return NextResponse.json(
                { error: 'Store not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, store });
    } catch (error: any) {
        console.error('Error updating store:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update store' },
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
        const { storeId } = await params;

        await connectDB();

        // Delete all related data
        await Promise.all([
            Product.deleteMany({ storeId }),
            Order.deleteMany({ storeId }),
            Store.findByIdAndDelete(storeId)
        ]);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting store:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete store' },
            { status: 500 }
        );
    }
}
