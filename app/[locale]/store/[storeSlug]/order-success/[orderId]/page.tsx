"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";
import { Loader2 } from "lucide-react";

export default function OrderSuccessPage() {
    const params = useParams();
    const router = useRouter();
    const storeSlug = params.storeSlug as string;
    const orderId = params.orderId as string;

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await fetch(`/api/checkout/order/${orderId}`);
                const data = await response.json();
                if (data.success) {
                    setOrder(data.data);
                }
            } catch (error) {
                console.error("Error fetching order:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg text-center p-8">
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
                <p className="text-muted-foreground mb-6">
                    Thank you requires for your purchase. Your order has been received and is being processed.
                </p>

                <div className="bg-muted/50 rounded-lg p-4 mb-8 text-left space-y-2">
                    <div className="flex justify-between">
                        <span className="text-sm font-medium">Order Number</span>
                        <span className="text-sm font-bold">{order.orderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium">Date</span>
                        <span className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium">Total Amount</span>
                        <span className="text-sm font-bold">
                            LKR {order.pricing.total.toFixed(2)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm font-medium">Payment Method</span>
                        <span className="text-sm capitalize">{order.paymentMethod}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <Button
                        className="w-full"
                        onClick={() => router.push(`/app/account/orders`)}
                    >
                        <Package className="w-4 h-4 mr-2" />
                        View My Orders
                    </Button>
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => router.push(`/store/${storeSlug}`)}
                    >
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        Continue Shopping
                    </Button>
                </div>
            </Card>
        </div>
    );
}
