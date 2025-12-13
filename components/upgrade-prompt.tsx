"use client";

import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Zap, Crown, Rocket } from "lucide-react";
import { PlanType, getPlanById, SelloPlans } from "@/lib/config/pricing";
import { getUpgradeBenefits, getNextUpgradePlan } from "@/lib/plan-utils";

interface UpgradePromptProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentPlan: PlanType;
    limitType: "stores" | "products" | "images";
    currentCount: number;
    maxAllowed: number;
}

const limitMessages = {
    stores: {
        title: "Store Limit Reached",
        description: "You've reached the maximum number of stores for your plan.",
    },
    products: {
        title: "Product Limit Reached",
        description: "You've reached the maximum number of products for this store.",
    },
    images: {
        title: "Image Limit Reached",
        description: "You've reached the maximum number of images for this product.",
    },
};

const planIcons: Record<PlanType, React.ReactNode> = {
    free: <Zap className="h-5 w-5" />,
    starter: <Sparkles className="h-5 w-5" />,
    business: <Rocket className="h-5 w-5" />,
    enterprise: <Crown className="h-5 w-5" />,
};

export function UpgradePrompt({
    open,
    onOpenChange,
    currentPlan,
    limitType,
    currentCount,
    maxAllowed,
}: UpgradePromptProps) {
    const router = useRouter();
    const message = limitMessages[limitType];
    const suggestedPlan = getNextUpgradePlan(currentPlan);
    const suggestedPlanInfo = suggestedPlan ? getPlanById(suggestedPlan) : null;
    const benefits = suggestedPlan
        ? getUpgradeBenefits(currentPlan, suggestedPlan)
        : [];

    const handleUpgrade = () => {
        onOpenChange(false);
        router.push("/app/billing");
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle>{message.title}</DialogTitle>
                            <DialogDescription>{message.description}</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Current usage */}
                    <div className="rounded-lg bg-muted/50 p-4">
                        <p className="text-sm text-muted-foreground">
                            You're currently using{" "}
                            <span className="font-semibold text-foreground">
                                {currentCount} of {maxAllowed}
                            </span>{" "}
                            {limitType} on the{" "}
                            <Badge variant="secondary" className="ml-1">
                                {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
                            </Badge>{" "}
                            plan.
                        </p>
                    </div>

                    {/* Upgrade suggestion */}
                    {suggestedPlanInfo && (
                        <div className="space-y-3">
                            <p className="text-sm font-medium">
                                Upgrade to {suggestedPlanInfo.name} to unlock:
                            </p>
                            <ul className="space-y-2">
                                {benefits.map((benefit, index) => (
                                    <li key={index} className="flex items-start gap-2 text-sm">
                                        <Check className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                                        <span>{benefit}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* Plan card */}
                            <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-primary/10 p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            {planIcons[suggestedPlan!]}
                                        </div>
                                        <div>
                                            <p className="font-semibold">{suggestedPlanInfo.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {suggestedPlanInfo.description}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold">
                                            ${suggestedPlanInfo.price}
                                        </p>
                                        <p className="text-xs text-muted-foreground">/month</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col gap-2 sm:flex-row">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Maybe Later
                    </Button>
                    <Button onClick={handleUpgrade} className="gap-2">
                        <Sparkles className="h-4 w-4" />
                        Upgrade Now
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Simple upgrade banner for inline use
 */
interface UpgradeBannerProps {
    currentPlan: PlanType;
    limitType: "stores" | "products" | "images";
    className?: string;
}

export function UpgradeBanner({
    currentPlan,
    limitType,
    className,
}: UpgradeBannerProps) {
    const router = useRouter();
    const message = limitMessages[limitType];

    return (
        <div
            className={`flex items-center justify-between rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 ${className}`}
        >
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50">
                    <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                    <p className="font-medium text-amber-900 dark:text-amber-100">
                        {message.title}
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                        {message.description}
                    </p>
                </div>
            </div>
            <Button
                size="sm"
                onClick={() => router.push("/app/billing")}
                className="gap-2 bg-amber-600 hover:bg-amber-700"
            >
                <Sparkles className="h-4 w-4" />
                Upgrade
            </Button>
        </div>
    );
}
