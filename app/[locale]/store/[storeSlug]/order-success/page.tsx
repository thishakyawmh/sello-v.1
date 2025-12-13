"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, ShoppingBag, ArrowRight } from "lucide-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export default function OrderSuccessPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const storeSlug = params.storeSlug as string;
    const orderId = searchParams.get('order');

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!orderId) {
            setLoading(false);
            return;
        }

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
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-green-50 to-white">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    // If no order found, still show success message
    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
            <Card className="w-full max-w-lg text-center shadow-xl border-0">
                <CardContent className="p-8">
                    {/* Success Icon */}
                    <div className="flex justify-center mb-6">
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce-slow">
                            <CheckCircle2 className="w-12 h-12 text-green-600" />
                        </div>
                    </div>

                    {/* Success Message */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Order Placed Successfully! 🎉
                    </h1>
                    <p className="text-muted-foreground mb-6">
                        Thank you for your purchase. Your order has been received and is being processed.
                    </p>

                    {/* Order Details */}
                    {order && (
                        <div className="bg-muted/50 rounded-lg p-4 mb-8 text-left space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-muted-foreground">Order Number</span>
                                <span className="text-sm font-bold text-primary">{order.orderNumber}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-muted-foreground">Date</span>
                                <span className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-muted-foreground">Total Amount</span>
                                <span className="text-lg font-bold text-green-600">
                                    LKR {order.pricing?.total?.toFixed(2) || '0.00'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-muted-foreground">Payment Method</span>
                                <span className="text-sm capitalize">{order.paymentMethod || 'Online'}</span>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        <Link href="/app/account/orders" className="block">
                            <Button className="w-full" size="lg">
                                <Package className="w-4 h-4 mr-2" />
                                See My Orders
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                        <Button
                            variant="outline"
                            className="w-full"
                            size="lg"
                            onClick={() => router.push(`/store/${storeSlug}`)}
                        >
                            <ShoppingBag className="w-4 h-4 mr-2" />
                            Continue Shopping
                        </Button>
                    </div>

                    {/* Email notification note */}
                    <p className="text-xs text-muted-foreground mt-6">
                        A confirmation email has been sent to your email address.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
