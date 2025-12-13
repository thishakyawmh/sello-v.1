"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store as StoreIcon, Package, ShoppingCart, TrendingUp, Plus, Sparkles } from "lucide-react";
import { Store } from "@/types";
import { PlanType, hasOrderManagement, getPlanLimits } from "@/lib/config/pricing";
import { canCreateStore, getPlanDisplayInfo } from "@/lib/plan-utils";
import { UpgradePrompt } from "@/components/upgrade-prompt";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const router = useRouter();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [userPlan, setUserPlan] = useState<PlanType>("free");
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [stats, setStats] = useState({
    totalStores: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  const fetchDashboardData = async () => {
    try {
      const [storesRes, analyticsRes, planRes] = await Promise.all([
        fetch("/api/stores"),
        fetch("/api/analytics"),
        fetch("/api/user/plan"),
      ]);

      const storesData = await storesRes.json();
      const analyticsData = await analyticsRes.json();
      const planData = await planRes.json();

      if (storesData.success) {
        setStores(storesData.data);
      }

      if (analyticsData.success) {
        setStats(analyticsData.data);
      }

      if (planData.success && planData.plan) {
        setUserPlan(planData.plan.type || "free");
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateStore = () => {
    const storeCheck = canCreateStore(userPlan, stores.length);

    if (!storeCheck.allowed) {
      setShowUpgradePrompt(true);
      return;
    }

    router.push("/app/stores/new");
  };

  // Check if plan supports order management (Business/Enterprise)
  const showOrderStats = hasOrderManagement(userPlan);
  const planInfo = getPlanDisplayInfo(userPlan);
  const planLimits = getPlanLimits(userPlan);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <Badge className={planInfo.badgeColor}>{planInfo.name}</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your stores.
          </p>
        </div>
        <Button onClick={handleCreateStore}>
          <Plus className="w-4 h-4 mr-2" />
          Create Store
        </Button>
      </div>

      {/* Stats Cards - Conditional based on plan */}
      <div className={`grid gap-4 md:grid-cols-2 ${showOrderStats ? 'lg:grid-cols-4' : 'lg:grid-cols-2'}`}>
        {/* Always show: Total Stores */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
            <StoreIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStores}</div>
            <p className="text-xs text-muted-foreground">
              {planLimits.maxStores >= 999999
                ? "Unlimited stores"
                : `${stats.totalStores} of ${planLimits.maxStores} stores used`
              }
            </p>
          </CardContent>
        </Card>

        {/* Always show: Total Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              Across all stores
            </p>
          </CardContent>
        </Card>

        {/* Only show for Business/Enterprise: Total Orders */}
        {showOrderStats && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground">
                All time orders
              </p>
            </CardContent>
          </Card>
        )}

        {/* Only show for Business/Enterprise: Total Revenue */}
        {showOrderStats && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                LKR {stats.totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                All time revenue
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Upgrade Banner for Free/Starter plans */}
      {!showOrderStats && (
        <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Unlock Order Management & Analytics</p>
                <p className="text-sm text-muted-foreground">
                  Upgrade to Business plan to manage orders directly and access detailed analytics.
                </p>
              </div>
            </div>
            <Button onClick={() => router.push("/app/billing")} variant="default">
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions or Recent Stores */}
      {stores.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Create your first store to start selling online
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <StoreIcon className="w-16 h-16 text-muted-foreground" />
              <p className="text-center text-muted-foreground max-w-md">
                You haven't created any stores yet. Click the button below to create your first online store and start selling!
              </p>
              <Button onClick={handleCreateStore} size="lg">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Store
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your Stores</CardTitle>
            <CardDescription>
              Quick access to your stores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stores.slice(0, 6).map((store) => (
                <Card
                  key={store._id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/app/stores/${store._id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{store.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {store.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">/{store.slug}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${store.isActive
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                        }`}>
                        {store.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {stores.length > 6 && (
              <div className="mt-4 text-center">
                <Button variant="outline" onClick={() => router.push("/app/stores")}>
                  View All Stores
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upgrade Prompt Modal */}
      <UpgradePrompt
        open={showUpgradePrompt}
        onOpenChange={setShowUpgradePrompt}
        currentPlan={userPlan}
        limitType="stores"
        currentCount={stores.length}
        maxAllowed={planLimits.maxStores}
      />
    </div>
  );
}
