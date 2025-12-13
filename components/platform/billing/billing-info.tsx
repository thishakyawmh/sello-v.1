"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { PlanType, getPlanById, getPlanLimits } from "@/lib/config/pricing";
import { getPlanDisplayInfo } from "@/lib/plan-utils";

interface UserPlan {
  type: PlanType;
  name: string;
  subscriptionId?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
}

export default function BillingInfo() {
  const [plan, setPlan] = useState<UserPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlan();
  }, []);

  const fetchPlan = async () => {
    try {
      const response = await fetch("/api/user/plan");
      const data = await response.json();
      if (data.success && data.plan) {
        setPlan(data.plan);
      }
    } catch (error) {
      console.error("Error fetching plan:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const planType = plan?.type || "free";
  const planInfo = getPlanDisplayInfo(planType);
  const planDetails = getPlanById(planType);
  const planLimits = getPlanLimits(planType);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Subscription Plan</CardTitle>
            <CardDescription>Manage your billing and subscription</CardDescription>
          </div>
          <Badge className={planInfo.badgeColor} variant="secondary">
            {planInfo.name}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Plan Details */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Current Plan</p>
            <p className="text-2xl font-bold">{planInfo.name}</p>
            {planDetails && planDetails.billingCycle !== "free" && (
              <p className="text-muted-foreground">
                {planDetails.currencySymbol}{planDetails.price}/month
              </p>
            )}
          </div>

          {plan?.currentPeriodEnd && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                {plan.cancelAtPeriodEnd ? "Access Until" : "Next Billing Date"}
              </p>
              <p className="text-lg font-medium">
                {new Date(plan.currentPeriodEnd).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              {plan.cancelAtPeriodEnd && (
                <Badge variant="destructive">Cancelled</Badge>
              )}
            </div>
          )}
        </div>

        {/* Plan Limits */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <p className="font-medium mb-3">Plan Limits</p>
          <div className="grid gap-2 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Stores</p>
              <p className="font-medium">
                {planLimits.maxStores >= 999999 ? "Unlimited" : `Up to ${planLimits.maxStores}`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Products per Store</p>
              <p className="font-medium">
                {planLimits.maxProductsPerStore >= 999999 ? "Unlimited" : `Up to ${planLimits.maxProductsPerStore}`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Images per Product</p>
              <p className="font-medium">Up to {planLimits.maxImagesPerProduct}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {planType !== "enterprise" && (
            <Link href="/app/billing/upgrade-plan">
              <Button className="w-full sm:w-auto">
                <ArrowUp className="w-4 h-4 mr-2" />
                Upgrade Plan
              </Button>
            </Link>
          )}

          {planType !== "free" && (
            <Link href="/app/billing/change-plan">
              <Button variant="outline" className="w-full sm:w-auto">
                <ArrowDown className="w-4 h-4 mr-2" />
                Change Plan
              </Button>
            </Link>
          )}

          {plan?.subscriptionId && (
            <Button variant="outline" className="w-full sm:w-auto">
              Manage Subscription
            </Button>
          )}
        </div>

        {/* Free Plan Upsell */}
        {planType === "free" && (
          <div className="p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-lg border border-primary/20">
            <p className="font-medium">Ready to grow?</p>
            <p className="text-sm text-muted-foreground mt-1">
              Upgrade to a paid plan for more stores, products, and powerful features like
              order management, analytics, and AI-powered descriptions.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
