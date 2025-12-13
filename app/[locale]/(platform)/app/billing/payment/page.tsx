"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    ArrowLeft,
    CreditCard,
    Lock,
    CheckCircle2,
    Loader2,
    Shield,
    Zap,
    Sparkles,
    Rocket,
    Crown,
    ArrowUp,
    ArrowDown
} from "lucide-react";
import { toast } from "sonner";
import { SelloPlans, PlanType, getPlanById } from "@/lib/config/pricing";
import { cn } from "@/lib/utils";

const planIcons: Record<PlanType, React.ReactNode> = {
    free: <Zap className="w-5 h-5" />,
    starter: <Sparkles className="w-5 h-5" />,
    business: <Rocket className="w-5 h-5" />,
    enterprise: <Crown className="w-5 h-5" />,
};

export default function PaymentPortalPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, isLoaded } = useUser();

    const currentPlan = searchParams.get("current") as PlanType || "free";
    const targetPlan = searchParams.get("plan") as PlanType || "starter";
    const isDowngrade = searchParams.get("type") === "downgrade";

    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [cardData, setCardData] = useState({
        cardNumber: "",
        expiryDate: "",
        cvv: "",
        cardholderName: ""
    });

    const targetPlanInfo = getPlanById(targetPlan);
    const currentPlanInfo = getPlanById(currentPlan);

    // Format card number with spaces
    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || "";
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(" ");
        } else {
            return value;
        }
    };

    // Format expiry date
    const formatExpiryDate = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        if (v.length >= 2) {
            return v.substring(0, 2) + "/" + v.substring(2, 4);
        }
        return v;
    };

    // Detect card brand
    const getCardBrand = (number: string) => {
        const num = number.replace(/\s/g, "");
        if (/^4/.test(num)) return "Visa";
        if (/^5[1-5]/.test(num)) return "Mastercard";
        if (/^3[47]/.test(num)) return "Amex";
        if (/^6(?:011|5)/.test(num)) return "Discover";
        return "Card";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate card data
        const cardNum = cardData.cardNumber.replace(/\s/g, "");
        if (cardNum.length < 15) {
            toast.error("Please enter a valid card number");
            return;
        }
        if (cardData.expiryDate.length < 5) {
            toast.error("Please enter a valid expiry date");
            return;
        }
        if (cardData.cvv.length < 3) {
            toast.error("Please enter a valid CVV");
            return;
        }
        if (!cardData.cardholderName.trim()) {
            toast.error("Please enter the cardholder name");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/plan-change-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPlan,
                    requestedPlan: targetPlan,
                    type: isDowngrade ? "downgrade" : "upgrade",
                    paymentDetails: {
                        cardLast4: cardNum.slice(-4),
                        cardBrand: getCardBrand(cardData.cardNumber)
                    }
                })
            });

            const data = await response.json();

            if (data.success) {
                setSubmitted(true);
                toast.success("Plan change request submitted!");
            } else {
                toast.error(data.error || "Failed to submit request");
            }
        } catch (error) {
            console.error("Error submitting plan change request:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    // Success state
    if (submitted) {
        return (
            <div className="max-w-lg mx-auto py-12">
                <Card className="border-green-200 dark:border-green-800">
                    <CardContent className="pt-8 text-center space-y-4">
                        <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="text-2xl font-bold">Request Submitted!</h2>
                        <p className="text-muted-foreground">
                            Your plan {isDowngrade ? "downgrade" : "upgrade"} request has been submitted for review.
                            An admin will review and approve your request shortly.
                        </p>
                        <div className="bg-muted/50 rounded-lg p-4 text-left">
                            <p className="text-sm font-medium">Request Details:</p>
                            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                <p>From: <span className="font-medium text-foreground">{currentPlanInfo?.name}</span></p>
                                <p>To: <span className="font-medium text-foreground">{targetPlanInfo?.name}</span></p>
                                <p>Type: <Badge variant={isDowngrade ? "secondary" : "default"} className="ml-1">
                                    {isDowngrade ? "Downgrade" : "Upgrade"}
                                </Badge></p>
                            </div>
                        </div>
                        <Button onClick={() => router.push("/app/billing")} className="mt-4">
                            Back to Billing
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8 space-y-6">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">
                    {isDowngrade ? "Downgrade" : "Upgrade"} Your Plan
                </h1>
                <p className="text-muted-foreground mt-2">
                    Complete your payment to {isDowngrade ? "downgrade" : "upgrade"} to the {targetPlanInfo?.name} plan
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Payment Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="w-5 h-5" />
                            Payment Details
                        </CardTitle>
                        <CardDescription>
                            Enter your card information to complete the {isDowngrade ? "downgrade" : "upgrade"}
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            {/* Card Number */}
                            <div className="space-y-2">
                                <Label htmlFor="cardNumber">Card Number</Label>
                                <div className="relative">
                                    <Input
                                        id="cardNumber"
                                        placeholder="4242 4242 4242 4242"
                                        value={cardData.cardNumber}
                                        onChange={(e) => setCardData({
                                            ...cardData,
                                            cardNumber: formatCardNumber(e.target.value)
                                        })}
                                        maxLength={19}
                                        className="pr-12"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">
                                        {getCardBrand(cardData.cardNumber)}
                                    </div>
                                </div>
                            </div>

                            {/* Expiry and CVV */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="expiry">Expiry Date</Label>
                                    <Input
                                        id="expiry"
                                        placeholder="MM/YY"
                                        value={cardData.expiryDate}
                                        onChange={(e) => setCardData({
                                            ...cardData,
                                            expiryDate: formatExpiryDate(e.target.value)
                                        })}
                                        maxLength={5}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cvv">CVV</Label>
                                    <Input
                                        id="cvv"
                                        placeholder="123"
                                        type="password"
                                        value={cardData.cvv}
                                        onChange={(e) => setCardData({
                                            ...cardData,
                                            cvv: e.target.value.replace(/\D/g, "").slice(0, 4)
                                        })}
                                        maxLength={4}
                                    />
                                </div>
                            </div>

                            {/* Cardholder Name */}
                            <div className="space-y-2">
                                <Label htmlFor="name">Cardholder Name</Label>
                                <Input
                                    id="name"
                                    placeholder="John Doe"
                                    value={cardData.cardholderName}
                                    onChange={(e) => setCardData({
                                        ...cardData,
                                        cardholderName: e.target.value
                                    })}
                                />
                            </div>

                            {/* Security Note */}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                                <Lock className="w-4 h-4 flex-shrink-0" />
                                <span>Your payment information is secure and encrypted</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                type="submit"
                                className={cn(
                                    "w-full",
                                    isDowngrade && "bg-amber-600 hover:bg-amber-700"
                                )}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        {isDowngrade ? (
                                            <ArrowDown className="w-4 h-4 mr-2" />
                                        ) : (
                                            <ArrowUp className="w-4 h-4 mr-2" />
                                        )}
                                        {isDowngrade ? "Confirm Downgrade" : "Confirm Upgrade"} - {targetPlanInfo?.currencySymbol}{targetPlanInfo?.price}/mo
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                {/* Order Summary */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Plan Change Visual */}
                            <div className="flex items-center justify-between gap-4">
                                {/* Current Plan */}
                                <div className="flex-1 p-3 rounded-lg bg-muted/50 text-center">
                                    <div className={cn(
                                        "mx-auto w-10 h-10 rounded-lg flex items-center justify-center mb-2",
                                        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                    )}>
                                        {planIcons[currentPlan]}
                                    </div>
                                    <p className="text-sm font-medium">{currentPlanInfo?.name}</p>
                                    <p className="text-xs text-muted-foreground">Current</p>
                                </div>

                                {/* Arrow */}
                                <div className={cn(
                                    "p-2 rounded-full",
                                    isDowngrade ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" : "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                                )}>
                                    {isDowngrade ? (
                                        <ArrowDown className="w-5 h-5" />
                                    ) : (
                                        <ArrowUp className="w-5 h-5" />
                                    )}
                                </div>

                                {/* Target Plan */}
                                <div className="flex-1 p-3 rounded-lg bg-primary/5 border border-primary/20 text-center">
                                    <div className={cn(
                                        "mx-auto w-10 h-10 rounded-lg flex items-center justify-center mb-2",
                                        "bg-primary/10 text-primary"
                                    )}>
                                        {planIcons[targetPlan]}
                                    </div>
                                    <p className="text-sm font-medium">{targetPlanInfo?.name}</p>
                                    <p className="text-xs text-muted-foreground">New Plan</p>
                                </div>
                            </div>

                            <Separator />

                            {/* Pricing */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">{targetPlanInfo?.name} Plan</span>
                                    <span>{targetPlanInfo?.currencySymbol}{targetPlanInfo?.price}/month</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-medium">
                                    <span>Total (Monthly)</span>
                                    <span className="text-lg">{targetPlanInfo?.currencySymbol}{targetPlanInfo?.price}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Features Card */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">What you&apos;ll get</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {targetPlanInfo?.featureList.slice(0, 5).map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    {/* Security Badge */}
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Shield className="w-4 h-4" />
                        <span>Secure checkout powered by Sello</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
