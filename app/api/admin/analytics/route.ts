import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Store, { IStore } from "@/models/store";
import Product, { IProduct } from "@/models/product";
import Order from "@/models/order";

export async function GET(request: NextRequest) {
    try {
        await requireAdmin();
        await connectDB();

        const { searchParams } = new URL(request.url);
        const timeframe = searchParams.get('timeframe') || '30d';

        // Calculate date range
        const now = new Date();
        const daysAgo = parseInt(timeframe);
        const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

        // Get all orders
        const allOrders = await Order.find().lean();
        const thisMonthOrders = await Order.find({
            createdAt: { $gte: startDate }
        }).lean();

        // Calculate revenue
        const totalRevenue = allOrders
            .filter(o => o.paymentStatus === 'paid')
            .reduce((sum, o) => sum + (o.pricing?.total || 0), 0);

        const thisMonthRevenue = thisMonthOrders
            .filter(o => o.paymentStatus === 'paid')
            .reduce((sum, o) => sum + (o.pricing?.total || 0), 0);

        // Calculate last month revenue for growth
        const lastMonthStart = new Date(now.getTime() - (daysAgo * 2) * 24 * 60 * 60 * 1000);
        const lastMonthEnd = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        const lastMonthOrders = await Order.find({
            createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
            paymentStatus: 'paid'
        }).lean();

        const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + (o.pricing?.total || 0), 0);
        const revenueGrowth = lastMonthRevenue > 0
            ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
            : 0;

        // Get user stats
        const [totalUsers, thisMonthUsers, adminCount, sellerCount] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ createdAt: { $gte: startDate } }),
            User.countDocuments({ role: 'admin' }),
            User.countDocuments({ role: 'seller' })
        ]);

        // Get store stats
        const [totalStores, activeStores, thisMonthStores] = await Promise.all([
            Store.countDocuments(),
            Store.countDocuments({ isActive: true }),
            Store.countDocuments({ createdAt: { $gte: startDate } })
        ]);

        // Get product stats
        const [totalProducts, thisMonthProducts, lowStockProducts] = await Promise.all([
            Product.countDocuments(),
            Product.countDocuments({ createdAt: { $gte: startDate } }),
            Product.countDocuments({ stock: { $lt: 10 } })
        ]);

        // Get top stores by revenue
        const topStoresData = await Order.aggregate([
            { $match: { paymentStatus: 'paid' } },
            {
                $group: {
                    _id: '$storeId',
                    revenue: { $sum: '$pricing.total' },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 }
        ]);

        const topStores = await Promise.all(
            topStoresData.map(async (item) => {
                const store = await Store.findById(item._id).lean() as IStore | null;
                return {
                    name: store?.name || 'Unknown Store',
                    revenue: item.revenue,
                    orders: item.orders
                };
            })
        );

        // Get top products by sales
        const topProductsData = await Order.aggregate([
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.productId',
                    sales: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
                }
            },
            { $sort: { sales: -1 } },
            { $limit: 5 }
        ]);

        const topProducts = await Promise.all(
            topProductsData.map(async (item) => {
                const product = await Product.findById(item._id).lean() as IProduct | null;
                return {
                    name: product?.name || 'Unknown Product',
                    sales: item.sales,
                    revenue: item.revenue
                };
            })
        );

        // Get recent activity
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('storeId', 'name')
            .lean();

        const recentActivity = recentOrders.map(order => {
            const populatedStore = order.storeId as unknown as { name?: string } | null;
            return {
                type: 'order',
                description: `New order ${order.orderNumber} from ${populatedStore?.name || 'Unknown Store'}`,
                timestamp: order.createdAt
            };
        });

        const analytics = {
            revenue: {
                total: totalRevenue,
                thisMonth: thisMonthRevenue,
                lastMonth: lastMonthRevenue,
                growth: revenueGrowth
            },
            orders: {
                total: allOrders.length,
                thisMonth: thisMonthOrders.length,
                pending: allOrders.filter(o => o.status === 'pending').length,
                completed: allOrders.filter(o => o.status === 'delivered').length
            },
            users: {
                total: totalUsers,
                thisMonth: thisMonthUsers,
                admins: adminCount,
                sellers: sellerCount
            },
            stores: {
                total: totalStores,
                active: activeStores,
                thisMonth: thisMonthStores
            },
            products: {
                total: totalProducts,
                thisMonth: thisMonthProducts,
                lowStock: lowStockProducts
            },
            topStores,
            topProducts,
            recentActivity
        };

        return NextResponse.json(analytics);
    } catch (error: any) {
        console.error('Error fetching analytics:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch analytics' },
            { status: 500 }
        );
    }
}
