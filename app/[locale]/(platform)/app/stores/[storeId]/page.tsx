"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    ArrowLeft, Package, ShoppingCart, Settings, Eye, Plus,
    MessageSquare, TrendingUp, Sparkles, BarChart3
} from "lucide-react";
import { Store } from "@/types";
import { Badge } from "@/components/ui/badge";
import { PlanType, hasOrderManagement, hasMessaging, hasAnalytics, getPlanLimits } from "@/lib/config/pricing";
import { canAddProduct, getStoreDetailTabs, getPlanDisplayInfo } from "@/lib/plan-utils";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function StoreDetailPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [store, setStore] = useState<Store | null>(null);
    const [userPlan, setUserPlan] = useState<PlanType>("free");
    const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
    const [stats, setStats] = useState({
        productCount: 0,
        orderCount: 0,
        totalRevenue: 0,
    });
    const [loading, setLoading] = useState(true);



    const fetchStore = useCallback(async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}`);
            const data = await response.json();

            if (data.success) {
                setStore(data.data);
                if (data.data.stats) {
                    setStats(data.data.stats);
                }
            } else {
                router.push("/app/stores");
            }
        } catch (error) {
            console.error("Error fetching store:", error);
            router.push("/app/stores");
        } finally {
            setLoading(false);
        }
    }, [storeId, router]);

    const fetchUserPlan = useCallback(async () => {
        try {
            const response = await fetch("/api/user/plan");
            const data = await response.json();
            if (data.success && data.plan) {
                setUserPlan(data.plan.type || "free");
            }
        } catch (error) {
            console.error("Error fetching user plan:", error);
        }
    }, []);

    useEffect(() => {
        if (storeId) {
            fetchStore();
            fetchUserPlan();
        }
    }, [storeId, fetchStore, fetchUserPlan]);

    const handleAddProduct = () => {
        const productCheck = canAddProduct(userPlan, stats.productCount);

        if (!productCheck.allowed) {
            setShowUpgradePrompt(true);
            return;
        }

        router.push(`/app/stores/${storeId}/products/new`);
    };

    // Plan-based feature checks
    const showOrderManagement = hasOrderManagement(userPlan);
    const showMessaging = hasMessaging(userPlan);
    const showAnalytics = hasAnalytics(userPlan);
    const planLimits = getPlanLimits(userPlan);
    const availableTabs = getStoreDetailTabs(userPlan);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!store) {
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.push("/app/stores")} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Stores
                </Button>
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold tracking-tight">{store.name}</h1>
                            <Badge variant={store.isActive ? "default" : "secondary"}>
                                {store.isActive ? "Active" : "Inactive"}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground mt-1">{store.description}</p>
                        <p className="text-sm text-muted-foreground mt-2">
                            Store URL: <span className="font-medium">sello.com/store/{store.slug}</span>
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => window.open(`/store/${store.slug}`, "_blank")}
                        >
                            <Eye className="w-4 h-4 mr-2" />
                            View Store
                        </Button>
                        {/* Only show Messages button for Business/Enterprise */}
                        {showMessaging && (
                            <Button
                                variant="outline"
                                onClick={() => router.push(`/app/stores/${storeId}/messages`)}
                            >
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Messages
                            </Button>
                        )}
                        <Button onClick={() => router.push(`/app/stores/${storeId}/settings`)}>
                            <Settings className="w-4 h-4 mr-2" />
                            Settings
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Cards - Conditional based on plan */}
            <div className={`grid gap-4 ${showOrderManagement ? 'md:grid-cols-3' : 'md:grid-cols-1'}`}>
                {/* Always show: Products count */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Products</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.productCount}</div>
                        <p className="text-xs text-muted-foreground">
                            {planLimits.maxProductsPerStore >= 999999
                                ? "Unlimited products"
                                : `${stats.productCount} of ${planLimits.maxProductsPerStore} products`
                            }
                        </p>
                    </CardContent>
                </Card>

                {/* Only show for Business/Enterprise */}
                {showOrderManagement && (
                    <>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Orders</CardTitle>
                                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.orderCount}</div>
                                <p className="text-xs text-muted-foreground">Total orders</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {store.currency} {stats.totalRevenue.toLocaleString()}
                                </div>
                                <p className="text-xs text-muted-foreground">Total revenue</p>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>

            {/* Upgrade Banner for Free/Starter plans */}
            {!showOrderManagement && (
                <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
                    <CardContent className="flex items-center justify-between py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                <Sparkles className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-medium">Unlock Order Management</p>
                                <p className="text-sm text-muted-foreground">
                                    Upgrade to Business plan to receive orders directly, manage customers, and view analytics.
                                </p>
                            </div>
                        </div>
                        <Button onClick={() => router.push("/app/billing")} variant="default">
                            Upgrade Plan
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Tabs - Conditional based on plan */}
            <Tabs defaultValue="products" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="products">Products</TabsTrigger>
                    {showOrderManagement && <TabsTrigger value="orders">Orders</TabsTrigger>}
                    {showMessaging && <TabsTrigger value="messages">Messages</TabsTrigger>}
                    {showAnalytics && <TabsTrigger value="analytics">Analytics</TabsTrigger>}
                </TabsList>

                {/* Products Tab - Always visible */}
                <TabsContent value="products" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Products</CardTitle>
                                    <CardDescription>Manage your store products</CardDescription>
                                </div>
                                <Button onClick={handleAddProduct}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Product
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {stats.productCount === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                    <Package className="w-16 h-16 text-muted-foreground" />
                                    <p className="text-center text-muted-foreground max-w-md">
                                        No products yet. Add your first product to start selling!
                                    </p>
                                    <Button onClick={handleAddProduct}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Your First Product
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-muted-foreground mb-4">
                                        You have {stats.productCount} product{stats.productCount !== 1 ? "s" : ""}
                                    </p>
                                    <Button
                                        variant="outline"
                                        onClick={() => router.push(`/app/stores/${storeId}/products`)}
                                    >
                                        View All Products
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Orders Tab - Only for Business/Enterprise */}
                {showOrderManagement && (
                    <TabsContent value="orders" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Orders</CardTitle>
                                <CardDescription>View and manage customer orders</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {stats.orderCount === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                        <ShoppingCart className="w-16 h-16 text-muted-foreground" />
                                        <p className="text-center text-muted-foreground max-w-md">
                                            No orders yet. Orders will appear here when customers make purchases.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-muted-foreground mb-4">
                                            You have {stats.orderCount} order{stats.orderCount !== 1 ? "s" : ""}
                                        </p>
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push(`/app/stores/${storeId}/orders`)}
                                        >
                                            View All Orders
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}

                {/* Messages Tab - Only for Business/Enterprise */}
                {showMessaging && (
                    <TabsContent value="messages" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Messages</CardTitle>
                                <CardDescription>Customer inquiries and conversations</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8">
                                    <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground mb-4">
                                        View and respond to customer messages
                                    </p>
                                    <Button
                                        variant="outline"
                                        onClick={() => router.push(`/app/stores/${storeId}/messages`)}
                                    >
                                        View All Messages
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}

                {/* Analytics Tab - Only for Business/Enterprise */}
                {showAnalytics && (
                    <TabsContent value="analytics" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Analytics</CardTitle>
                                <CardDescription>Store performance and insights</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-8">
                                    <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground mb-4">
                                        View detailed analytics for this store
                                    </p>
                                    <Button
                                        variant="outline"
                                        onClick={() => router.push(`/app/stores/${storeId}/analytics`)}
                                    >
                                        View Analytics
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}
            </Tabs>

            {/* Upgrade Prompt Modal */}
            <UpgradePrompt
                open={showUpgradePrompt}
                onOpenChange={setShowUpgradePrompt}
                currentPlan={userPlan}
                limitType="products"
                currentCount={stats.productCount}
                maxAllowed={planLimits.maxProductsPerStore}
            />
        </div>
    );
}
