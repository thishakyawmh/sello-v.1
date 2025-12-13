"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    BarChart3,
    TrendingUp,
    DollarSign,
    ShoppingCart,
    CreditCard,
    ArrowUpRight,
    Store
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

// Mock data for the chart


export default function PlatformAnalyticsPage() {
    const router = useRouter();
    const [timeframe, setTimeframe] = useState("7d");
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalStores: 0,
        totalProducts: 0,
        userPlan: 'free',
        chartData: [] as any[],
        topStores: [] as any[]
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await fetch(`/api/analytics?timeframe=${timeframe}`);
                const data = await response.json();
                if (data.success) {
                    setStats(data.data);
                }
            } catch (error) {
                console.error("Error fetching analytics:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, [timeframe]);
    // Added timeframe as dependency

    const avgOrderValue = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Overview Analytics</h1>
                    <p className="text-muted-foreground mt-1">
                        Aggregated performance across all your stores
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant={timeframe === "7d" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTimeframe("7d")}
                    >
                        7 Days
                    </Button>
                    <Button
                        variant={timeframe === "30d" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTimeframe("30d")}
                    >
                        30 Days
                    </Button>
                </div>
            </div>

            {/* Key Metrics grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Total Revenue */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            LKR {stats.totalRevenue.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Lifetime revenue
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalOrders}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Across all stores
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Stores</CardTitle>
                        <Store className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalStores}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Total stores
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">LKR {avgOrderValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Per order average
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                {/* Main Revenue Chart */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Revenue Overview</CardTitle>
                        <CardDescription>
                            Your earnings over the last {timeframe === '7d' ? '7 days' : '30 days'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.chartData.length > 0 ? stats.chartData : []}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="name"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `LKR ${value}`}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Performance / Best Performers */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Top Performing Stores</CardTitle>
                        <CardDescription>
                            Your stores ranked by revenue
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {stats.topStores && stats.topStores.length > 0 ? (
                            <div className="space-y-4">
                                {stats.topStores.map((store: any, index: number) => (
                                    <div key={index} className="flex items-center">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                                            <Store className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="ml-4 space-y-1">
                                            <p className="text-sm font-medium leading-none">{store.name}</p>
                                            <p className="text-xs text-muted-foreground">{store.orders} orders</p>
                                        </div>
                                        <div className="ml-auto font-medium">
                                            LKR {store.revenue.toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[300px] text-center space-y-4">
                                <TrendingUp className="w-12 h-12 text-muted-foreground/50" />
                                <div className="space-y-1">
                                    <p className="font-medium">No Data Available</p>
                                    <p className="text-sm text-muted-foreground">
                                        Start selling to see your top performing stores here.
                                    </p>
                                </div>
                                <Button variant="outline" onClick={() => router.push("/app")}>
                                    Go to Dashboard
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
