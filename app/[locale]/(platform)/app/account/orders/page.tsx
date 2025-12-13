"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";
import { toast } from "sonner";

interface Order {
    _id: string;
    orderNumber: string;
    items: {
        name: string;
        quantity: number;
        price: number;
    }[];
    status: string;
    pricing: {
        total: number;
    };
    createdAt: string;
}

export default function OrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch("/api/account/orders");
            const data = await response.json();
            if (data.success) {
                setOrders(data.data);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            toast.error("Failed to load orders");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
                <p className="text-muted-foreground mt-1">
                    Track your order history
                </p>
            </div>

            <div className="grid gap-4">
                {orders.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <Package className="w-12 h-12 mb-4" />
                            <p>No orders yet</p>
                        </CardContent>
                    </Card>
                ) : (
                    orders.map((order) => (
                        <Card key={order._id}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <div>
                                    <CardTitle className="text-base">Order {order.orderNumber}</CardTitle>
                                    <CardDescription>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </CardDescription>
                                </div>
                                <Badge variant={order.status === "completed" ? "default" : "secondary"}>
                                    {order.status}
                                </Badge>
                            </CardHeader>
                            <CardContent>
                                <div className="mt-4 space-y-2">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between text-sm">
                                            <span>{item.quantity} x {item.name}</span>
                                            <span>LKR {(item.price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    ))}
                                    <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                                        <span>Total</span>
                                        <span>LKR {order.pricing.total.toFixed(2)}</span>
                                    </div>

                                    {(order.status === "confirmed" || order.status === "shipped" || order.status === "delivered") && (
                                        <Button
                                            className="w-full mt-4"
                                            variant="secondary"
                                            onClick={() => router.push(`/app/account/orders/${order._id}/track`)}
                                        >
                                            Track Order
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
