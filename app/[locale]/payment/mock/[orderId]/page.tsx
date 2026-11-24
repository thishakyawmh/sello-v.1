"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, CreditCard, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function MockPaymentPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.orderId as string;

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState("visa");

    useEffect(() => {
        fetchOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId]);

    const fetchOrder = async () => {
        try {
            const response = await fetch(`/api/checkout/order/${orderId}`);
            const data = await response.json();

            if (data.success) {
                setOrder(data.data);
            } else {
                toast.error("Order not found");
            }
        } catch (error) {
            console.error("Error fetching order:", error);
            toast.error("Failed to load order");
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        setProcessing(true);
        // Simulate delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        try {
            const response = await fetch("/api/payment/execute", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId,
                    paymentMethod
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Payment Successful!");
                router.push(data.redirectUrl);
            } else {
                toast.error(data.error || "Payment failed");
            }
        } catch (error) {
            console.error("Payment error:", error);
            toast.error("Payment flow interrupted");
        } finally {
            setProcessing(false);
        }
    };

    if (process.env.NODE_ENV === "production") {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 text-center">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Mock payment unavailable</CardTitle>
                        <CardDescription>Use the configured payment provider to complete a real order. This demo payment screen is disabled in production.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center">
                        <CreditCard className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">Sello Secure Pay</CardTitle>
                    <CardDescription>Order #{order.orderNumber}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center space-y-2">
                        <p className="text-muted-foreground">Total Amount</p>
                        <h2 className="text-4xl font-bold">
                            LKR {order.pricing.total.toFixed(2)}
                        </h2>
                    </div>

                    <div className="space-y-4">
                        <p className="text-sm font-medium">Select Payment Method</p>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                className={`p-4 border rounded-lg flex flex-col items-center gap-2 transition-all ${paymentMethod === 'visa' ? 'border-primary bg-primary/5' : 'hover:border-gray-400'}`}
                                onClick={() => setPaymentMethod('visa')}
                            >
                                <span className="font-bold">VISA / Master</span>
                            </button>
                            <button
                                className={`p-4 border rounded-lg flex flex-col items-center gap-2 transition-all ${paymentMethod === 'gpay' ? 'border-primary bg-primary/5' : 'hover:border-gray-400'}`}
                                onClick={() => setPaymentMethod('gpay')}
                            >
                                <span className="font-bold">Google Pay</span>
                            </button>
                        </div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                        <ShieldCheck className="w-4 h-4" />
                        <span>256-bit Secure Encryption</span>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button
                        className="w-full h-12 text-lg"
                        onClick={handlePayment}
                        disabled={processing}
                    >
                        {processing ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Processing Payment...
                            </>
                        ) : (
                            `Pay LKR ${order.pricing.total.toFixed(2)}`
                        )}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
