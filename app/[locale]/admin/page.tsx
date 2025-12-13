import { requireAdmin } from "@/lib/admin-utils";
import connectDB from "@/lib/db";
import User from "@/models/user";
import Store from "@/models/store";
import Order from "@/models/order";
import Product from "@/models/product";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Users,
    Store as StoreIcon,
    Package,
    ShoppingCart,
    DollarSign,
    Activity,
    ArrowUpRight,
    Crown,
    Rocket,
    Sparkles,
    Zap,
    UserCheck,
    UserCog,
    ExternalLink
} from "lucide-react";

async function getAdminStats() {
    await connectDB();

    const [
        totalUsers,
        totalStores,
        totalProducts,
        totalOrders,
        activeStores,
        recentOrders,
        // User role counts
        sellerCount,
        customerCount,
        adminCount,
        // Plan breakdown
        freePlanCount,
        starterPlanCount,
        businessPlanCount,
        enterprisePlanCount,
    ] = await Promise.all([
        User.countDocuments(),
        Store.countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(),
        Store.countDocuments({ isActive: true }),
        Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('storeId', 'name')
            .lean(),
        // User role counts
        User.countDocuments({ role: 'seller' }),
        User.countDocuments({ role: 'customer' }),
        User.countDocuments({ $or: [{ role: 'admin' }, { isAdmin: true }] }),
        // Plan breakdown
        User.countDocuments({ 'plan.type': 'free' }),
        User.countDocuments({ 'plan.type': 'starter' }),
        User.countDocuments({ 'plan.type': 'business' }),
        User.countDocuments({ 'plan.type': 'enterprise' }),
    ]);

    // Calculate total revenue
    const orders = await Order.find({ paymentStatus: 'paid' }).lean();
    const totalRevenue = orders.reduce((sum, order) => sum + (order.pricing?.total || 0), 0);

    // Get recent users with their plans
    const recentUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

    // Calculate monthly recurring revenue (MRR) estimate
    const mrr = (starterPlanCount * 9) + (businessPlanCount * 29) + (enterprisePlanCount * 79);

    return {
        totalUsers,
        totalStores,
        totalProducts,
        totalOrders,
        activeStores,
        totalRevenue,
        recentOrders,
        recentUsers,
        // Role counts
        sellerCount,
        customerCount,
        adminCount,
        // Plan breakdown
        planBreakdown: {
            free: freePlanCount,
            starter: starterPlanCount,
            business: businessPlanCount,
            enterprise: enterprisePlanCount,
        },
        mrr,
    };
}

const planColors: Record<string, string> = {
    free: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    starter: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    business: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    enterprise: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

const planIcons: Record<string, React.ReactNode> = {
    free: <Zap className="w-4 h-4" />,
    starter: <Sparkles className="w-4 h-4" />,
    business: <Rocket className="w-4 h-4" />,
    enterprise: <Crown className="w-4 h-4" />,
};

export default async function AdminDashboardPage() {
    await requireAdmin();
    const stats = await getAdminStats();

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers.toLocaleString(),
            icon: Users,
            description: `${stats.sellerCount} sellers, ${stats.customerCount} customers`,
            color: "text-blue-600",
        },
        {
            title: "Total Stores",
            value: stats.totalStores.toLocaleString(),
            icon: StoreIcon,
            description: `${stats.activeStores} active`,
            color: "text-green-600",
        },
        {
            title: "Total Products",
            value: stats.totalProducts.toLocaleString(),
            icon: Package,
            description: "Listed products",
            color: "text-purple-600",
        },
        {
            title: "Total Orders",
            value: stats.totalOrders.toLocaleString(),
            icon: ShoppingCart,
            description: "All time orders",
            color: "text-orange-600",
        },
        {
            title: "Total Revenue",
            value: `LKR ${stats.totalRevenue.toLocaleString()}`,
            icon: DollarSign,
            description: "From paid orders",
            color: "text-emerald-600",
        },
        {
            title: "Est. MRR",
            value: `$${stats.mrr.toLocaleString()}`,
            icon: Activity,
            description: "Monthly recurring revenue",
            color: "text-pink-600",
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Platform overview and management</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/admin/users">
                        <Button variant="outline">
                            <UserCog className="w-4 h-4 mr-2" />
                            Manage Users
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {statCards.map((stat) => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* User Breakdown */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Sellers & Customers */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            User Breakdown
                        </CardTitle>
                        <CardDescription>Registered users by role</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                        <StoreIcon className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Sellers</p>
                                        <p className="text-xs text-muted-foreground">Store owners</p>
                                    </div>
                                </div>
                                <div className="text-2xl font-bold">{stats.sellerCount}</div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                        <UserCheck className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Customers</p>
                                        <p className="text-xs text-muted-foreground">Shoppers</p>
                                    </div>
                                </div>
                                <div className="text-2xl font-bold">{stats.customerCount}</div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
                                        <Crown className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Admins</p>
                                        <p className="text-xs text-muted-foreground">Platform administrators</p>
                                    </div>
                                </div>
                                <div className="text-2xl font-bold">{stats.adminCount}</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Billing Plans Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5" />
                            Billing Plans
                        </CardTitle>
                        <CardDescription>Sellers by subscription plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {Object.entries(stats.planBreakdown).map(([plan, count]) => (
                                <div
                                    key={plan}
                                    className="flex items-center justify-between p-3 rounded-lg border"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${planColors[plan]}`}>
                                            {planIcons[plan]}
                                        </div>
                                        <div>
                                            <p className="font-medium capitalize">{plan}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {plan === 'free' ? 'Free' :
                                                    plan === 'starter' ? '$9/mo' :
                                                        plan === 'business' ? '$29/mo' : '$79/mo'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold">{count}</div>
                                        <p className="text-xs text-muted-foreground">
                                            {((count / stats.totalUsers) * 100).toFixed(1)}%
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Estimated MRR</span>
                                <span className="text-lg font-bold text-green-600">
                                    ${stats.mrr}/month
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Orders */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Orders</CardTitle>
                            <CardDescription>Latest platform orders</CardDescription>
                        </div>
                        <Link href="/admin/orders">
                            <Button variant="ghost" size="sm">
                                View All
                                <ExternalLink className="w-3 h-3 ml-1" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.recentOrders.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">No recent orders</p>
                            ) : (
                                stats.recentOrders.map((order: any) => (
                                    <div key={order._id} className="flex items-center justify-between border-b pb-3 last:border-0">
                                        <div>
                                            <p className="text-sm font-medium">{order.orderNumber}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.storeId?.name || 'Unknown Store'}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium">
                                                LKR {order.pricing?.total?.toLocaleString() || 0}
                                            </p>
                                            <Badge variant="outline" className="text-xs">
                                                {order.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Users */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Signups</CardTitle>
                            <CardDescription>Newly registered users</CardDescription>
                        </div>
                        <Link href="/admin/users">
                            <Button variant="ghost" size="sm">
                                View All
                                <ExternalLink className="w-3 h-3 ml-1" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.recentUsers.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">No recent users</p>
                            ) : (
                                stats.recentUsers.map((user: any) => (
                                    <div key={user._id} className="flex items-center justify-between border-b pb-3 last:border-0">
                                        <div className="flex items-center gap-3">
                                            {user.picture ? (
                                                <img
                                                    src={user.picture}
                                                    alt={user.firstName || 'User'}
                                                    className="h-8 w-8 rounded-full"
                                                />
                                            ) : (
                                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <Users className="h-4 w-4" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-medium">
                                                    {user.firstName} {user.lastName}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {user.emailAddress?.[0]}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge className={planColors[user.plan?.type || 'free']} variant="secondary">
                                                {user.plan?.type || 'free'}
                                            </Badge>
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
