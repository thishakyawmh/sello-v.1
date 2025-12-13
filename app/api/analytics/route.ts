import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import Order from "@/models/order";
import User from "@/models/user";

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const user = await currentUser();

        if (!user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        // Get user's plan
        const dbUser = await User.findOne({ id: user.id });
        const userPlan = dbUser?.plan?.type || 'free';

        const url = new URL(req.url);
        const timeframe = url.searchParams.get("timeframe") || "7d";

        // Calculate start date
        const startDate = new Date();
        const daysToSubtract = timeframe === "30d" ? 30 : 7;
        startDate.setDate(startDate.getDate() - daysToSubtract);
        startDate.setHours(0, 0, 0, 0);

        const stores = await Store.find({ sellerId: user.id });
        const storeIds = stores.map(store => store._id);
        const storeNameMap = stores.reduce((acc, store) => {
            acc[store._id.toString()] = store.name;
            return acc;
        }, {} as Record<string, string>);

        const totalStores = stores.length;

        const totalProducts = await Product.countDocuments({
            storeId: { $in: storeIds }
        });

        const totalOrders = await Order.countDocuments({
            storeId: { $in: storeIds }
        });

        // Revenue aggregation (product revenue only, delivery fees go to delivery partner)
        const revenueAggregation = await Order.aggregate([
            {
                $match: {
                    storeId: { $in: storeIds },
                    status: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: null,
                    // Product revenue only (subtotal)
                    totalRevenue: { $sum: "$pricing.subtotal" }
                }
            }
        ]);

        const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

        // Daily revenue trend
        const dailyRevenue = await Order.aggregate([
            {
                $match: {
                    storeId: { $in: storeIds },
                    status: { $ne: 'cancelled' },
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    total: { $sum: "$pricing.subtotal" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Fill in missing days
        const chartData = [];
        for (let i = 0; i < daysToSubtract; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (daysToSubtract - 1 - i));
            const dateString = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            const dayData = dailyRevenue.find(d => d._id === dateString);
            chartData.push({
                name: dayName,
                date: dateString,
                total: dayData ? dayData.total : 0
            });
        }

        // Top performing stores
        const topStoresData = await Order.aggregate([
            {
                $match: {
                    storeId: { $in: storeIds },
                    status: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: "$storeId",
                    revenue: { $sum: "$pricing.subtotal" },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 }
        ]);

        const topStores = topStoresData.map(item => ({
            name: storeNameMap[item._id.toString()] || "Unknown Store",
            revenue: item.revenue,
            orders: item.orders
        }));

        return NextResponse.json({
            success: true,
            data: {
                totalStores,
                totalProducts,
                totalOrders,
                totalRevenue,
                userPlan,
                chartData,
                topStores
            }
        });

    } catch (error) {
        console.error("Error fetching analytics:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
