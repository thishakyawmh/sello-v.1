import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { connectDB } from "@/lib/db";
import Store, { IStore } from "@/models/store";
import Product from "@/models/product";
import Order from "@/models/order";

export async function GET(request: NextRequest) {
    try {
        await requireAdmin();
        await connectDB();

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const search = searchParams.get('search');
        const status = searchParams.get('status');

        let query: any = {};

        if (status === 'active') {
            query.isActive = true;
        } else if (status === 'inactive') {
            query.isActive = false;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } },
                { sellerEmail: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const stores = await Store.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as unknown as IStore[];

        // Enrich with counts and revenue
        const enrichedStores = await Promise.all(
            stores.map(async (store) => {
                const [productCount, orders] = await Promise.all([
                    Product.countDocuments({ storeId: store._id }),
                    Order.find({ storeId: store._id, paymentStatus: 'paid' }).lean()
                ]);

                const revenue = orders.reduce((sum, order) => sum + (order.pricing?.total || 0), 0);
                const orderCount = await Order.countDocuments({ storeId: store._id });

                return {
                    ...store,
                    productCount,
                    orderCount,
                    revenue
                };
            })
        );

        const total = await Store.countDocuments(query);

        return NextResponse.json({
            stores: enrichedStores,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error: any) {
        console.error('Error fetching stores:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch stores' },
            { status: 500 }
        );
    }
}
