"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    BarChart3,
    TrendingUp,
    DollarSign,
    ShoppingCart,
    Users,
    Store,
    Activity
} from "lucide-react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

interface AnalyticsData {
    revenue: {
        total: number;
        thisMonth: number;
        lastMonth: number;
        growth: number;
    };
    orders: {
        total: number;
        thisMonth: number;
        pending: number;
        completed: number;
    };
    users: {
        total: number;
        thisMonth: number;
        admins: number;
        sellers: number;
    };
    stores: {
        total: number;
        active: number;
        thisMonth: number;
    };
    products: {
        total: number;
        thisMonth: number;
        lowStock: number;
    };
    topStores: Array<{
        name: string;
        revenue: number;
        orders: number;
    }>;
    topProducts: Array<{
        name: string;
        sales: number;
        revenue: number;
    }>;
    recentActivity: Array<{
        type: string;
        description: string;
        timestamp: string;
    }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AdminAnalyticsPage() {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/admin/analytics?timeframe=${timeframe}`);
            if (!response.ok) throw new Error('Failed to fetch analytics');
            const data = await response.json();
            setAnalytics(data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    }, [timeframe]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    if (loading || !analytics) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Activity className="h-8 w-8 animate-spin mx-auto mb-2" />
                    <p className="text-muted-foreground">Loading analytics...</p>
                </div>
            </div>
        );
    }

    // Prepare chart data
    const orderStatusData = [
        { name: 'Pending', value: analytics.orders.pending },
        { name: 'Completed', value: analytics.orders.completed },
    ];

    const storeRevenueData = analytics.topStores.map(store => ({
        name: store.name.substring(0, 15),
        revenue: store.revenue,
        orders: store.orders
    }));

    const productSalesData = analytics.topProducts.map(product => ({
        name: product.name.substring(0, 15),
        sales: product.sales
    }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
                    <p className="text-muted-foreground">Platform performance and insights</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setTimeframe('7d')}
                        className={`px-4 py-2 rounded-lg ${timeframe === '7d' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                        7 Days
                    </button>
                    <button
                        onClick={() => setTimeframe('30d')}
                        className={`px-4 py-2 rounded-lg ${timeframe === '30d' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                        30 Days
                    </button>
                    <button
                        onClick={() => setTimeframe('90d')}
                        className={`px-4 py-2 rounded-lg ${timeframe === '90d' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                        90 Days
                    </button>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            LKR {analytics.revenue.total.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            This month: LKR {analytics.revenue.thisMonth.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                            <TrendingUp className="h-3 w-3 text-green-500" />
                            <span className="text-xs text-green-500">
                                +{analytics.revenue.growth.toFixed(1)}% from last month
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analytics.orders.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {analytics.orders.pending} pending • {analytics.orders.completed} completed
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Stores</CardTitle>
                        <Store className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analytics.stores.active}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {analytics.stores.thisMonth} new this month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analytics.users.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {analytics.users.thisMonth} new this month
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 1 */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Store Revenue Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Revenue by Store</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={storeRevenueData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="revenue" fill="#8884d8" name="Revenue (LKR)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Order Status Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Order Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={orderStatusData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) =>
                                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                                    }
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {orderStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Product Sales */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Selling Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={productSalesData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={100} />
                                <Tooltip />
                                <Bar dataKey="sales" fill="#00C49F" name="Units Sold" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Platform Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto">
                            {analytics.recentActivity.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
                            ) : (
                                analytics.recentActivity.map((activity, index) => (
                                    <div key={index} className="flex items-start gap-3 border-b pb-3 last:border-0">
                                        <Activity className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm truncate">{activity.description}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(activity.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
