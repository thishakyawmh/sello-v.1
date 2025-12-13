"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, Zap, Sparkles, Rocket, Crown, ArrowLeft, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { SelloPlans, PlanType } from "@/lib/config/pricing";
import { getPlanDisplayInfo } from "@/lib/plan-utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const planIcons: Record<PlanType, React.ReactNode> = {
    free: <Zap className="w-6 h-6" />,
    starter: <Sparkles className="w-6 h-6" />,
    business: <Rocket className="w-6 h-6" />,
    enterprise: <Crown className="w-6 h-6" />,
};

export default function ChangePlanPage() {
    const router = useRouter();
    const [currentPlan, setCurrentPlan] = useState<PlanType>("free");
    const [loading, setLoading] = useState(true);
    const [changing, setChanging] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        planId: PlanType | null;
        isDowngrade: boolean;
    }>({ open: false, planId: null, isDowngrade: false });

    useEffect(() => {
        fetchCurrentPlan();
    }, []);

    const fetchCurrentPlan = async () => {
        try {
            const response = await fetch("/api/user/plan");
            const data = await response.json();
            if (data.success && data.plan) {
                setCurrentPlan(data.plan.type || "free");
            }
        } catch (error) {
            console.error("Error fetching plan:", error);
        } finally {
            setLoading(false);
        }
    };

    const getPlanIndex = (planId: PlanType) => {
        return SelloPlans.findIndex(p => p.id === planId);
    };

    const handleSelectPlan = (planId: PlanType) => {
        if (planId === currentPlan) return;

        const isDowngrade = getPlanIndex(planId) < getPlanIndex(currentPlan);
        setConfirmDialog({ open: true, planId, isDowngrade });
    };

    const handleConfirmChange = () => {
        if (!confirmDialog.planId) return;

        // Redirect to payment portal with plan details
        const params = new URLSearchParams({
            current: currentPlan,
            plan: confirmDialog.planId,
            type: confirmDialog.isDowngrade ? "downgrade" : "upgrade"
        });

        router.push(`/app/billing/payment?${params.toString()}`);
        setConfirmDialog({ open: false, planId: null, isDowngrade: false });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const currentPlanInfo = getPlanDisplayInfo(currentPlan);

    return (
        <section className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.push("/app/billing")} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Billing
                </Button>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold tracking-tight">Change Your Plan</h1>
                    <Badge className={currentPlanInfo.badgeColor}>Current: {currentPlanInfo.name}</Badge>
                </div>
                <p className="text-muted-foreground mt-2">
                    Upgrade or downgrade your plan anytime. Changes take effect immediately.
                </p>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {SelloPlans.map((plan) => {
                    const isCurrentPlan = plan.id === currentPlan;
                    const isDowngrade = getPlanIndex(plan.id) < getPlanIndex(currentPlan);
                    const isUpgrade = getPlanIndex(plan.id) > getPlanIndex(currentPlan);

                    return (
                        <Card
                            key={plan.id}
                            className={cn(
                                "relative overflow-hidden transition-all duration-300",
                                plan.popular && "ring-2 ring-primary shadow-lg",
                                isCurrentPlan && "bg-muted/50 ring-2 ring-green-500"
                            )}
                        >
                            {plan.popular && !isCurrentPlan && (
                                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-bl-lg">
                                    Most Popular
                                </div>
                            )}

                            {isCurrentPlan && (
                                <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                                    Current Plan
                                </div>
                            )}

                            <CardHeader className="pb-4">
                                <div className={cn(
                                    "flex h-12 w-12 items-center justify-center rounded-xl mb-3",
                                    plan.id === "free" && "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                                    plan.id === "starter" && "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
                                    plan.id === "business" && "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
                                    plan.id === "enterprise" && "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
                                )}>
                                    {planIcons[plan.id]}
                                </div>
                                <CardTitle className="text-xl">{plan.name}</CardTitle>
                                <CardDescription className="line-clamp-2">{plan.description}</CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-6">
                                {/* Price */}
                                <div>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-4xl font-bold">
                                            {plan.billingCycle === "free" ? "Free" : `${plan.currencySymbol}${plan.price}`}
                                        </span>
                                        {plan.billingCycle !== "free" && (
                                            <span className="text-muted-foreground">/month</span>
                                        )}
                                    </div>
                                </div>

                                {/* Features */}
                                <ul className="space-y-2.5">
                                    {plan.featureList.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA Button */}
                                <Button
                                    className={cn(
                                        "w-full",
                                        isUpgrade && !isCurrentPlan && "bg-primary hover:bg-primary/90",
                                        isDowngrade && "border-amber-500 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                    )}
                                    variant={isCurrentPlan ? "secondary" : isDowngrade ? "outline" : "default"}
                                    disabled={isCurrentPlan}
                                    onClick={() => handleSelectPlan(plan.id)}
                                >
                                    {isCurrentPlan
                                        ? "Current Plan"
                                        : isDowngrade
                                            ? "Downgrade"
                                            : plan.id === "free"
                                                ? "Get Started"
                                                : "Upgrade"
                                    }
                                </Button>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Trust Indicators */}
            <div className="text-center py-8 border-t">
                <p className="text-muted-foreground">
                    ✓ No setup fees &nbsp; ✓ No transaction fees &nbsp; ✓ Cancel anytime &nbsp; ✓ 24/7 Support
                </p>
            </div>

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog({ ...confirmDialog, open })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            {confirmDialog.isDowngrade && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                            {confirmDialog.isDowngrade ? "Confirm Downgrade" : "Confirm Plan Change"}
                        </DialogTitle>
                        <DialogDescription>
                            {confirmDialog.isDowngrade ? (
                                <div className="space-y-3">
                                    <p>
                                        Are you sure you want to downgrade to the <span className="font-semibold">{confirmDialog.planId}</span> plan?
                                    </p>
                                    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-amber-800 dark:text-amber-200">
                                        <p className="text-sm font-medium">Important:</p>
                                        <ul className="text-sm mt-1 space-y-1 list-disc list-inside">
                                            <li>You may lose access to some features</li>
                                            <li>Store/product limits will be reduced</li>
                                            <li>Changes take effect immediately</li>
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <p>
                                    You are about to {confirmDialog.isDowngrade ? "downgrade" : "upgrade"} to the{" "}
                                    <span className="font-semibold">{confirmDialog.planId}</span> plan.
                                    This change will take effect immediately.
                                </p>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDialog({ open: false, planId: null, isDowngrade: false })}
                            disabled={changing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant={confirmDialog.isDowngrade ? "destructive" : "default"}
                            onClick={handleConfirmChange}
                            disabled={changing}
                        >
                            {changing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                confirmDialog.isDowngrade ? "Confirm Downgrade" : "Confirm Change"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
