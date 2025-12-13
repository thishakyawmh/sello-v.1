import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import Order from "@/models/order";

export async function POST(request: NextRequest) {
    try {
        await requireAdmin();
        const body = await request.json();
        const { action, storeIds } = body;

        if (!action || !storeIds || !Array.isArray(storeIds)) {
            return NextResponse.json(
                { error: 'Invalid request. Provide action and storeIds array' },
                { status: 400 }
            );
        }

        await connectDB();

        let result;

        switch (action) {
            case 'activate':
                result = await Store.updateMany(
                    { _id: { $in: storeIds } },
                    { $set: { isActive: true } }
                );
                break;

            case 'deactivate':
                result = await Store.updateMany(
                    { _id: { $in: storeIds } },
                    { $set: { isActive: false } }
                );
                break;

            case 'delete':
                // Delete all related data
                await Promise.all([
                    Product.deleteMany({ storeId: { $in: storeIds } }),
                    Order.deleteMany({ storeId: { $in: storeIds } }),
                    Store.deleteMany({ _id: { $in: storeIds } })
                ]);
                result = { deletedCount: storeIds.length };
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
            message: `Successfully processed ${storeIds.length} stores`
        });
    } catch (error: any) {
        console.error('Error in bulk store operations:', error);
        return NextResponse.json(
            { error: error.message || 'Bulk operation failed' },
            { status: 500 }
        );
    }
}
