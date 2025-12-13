"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Check, Package, Truck, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function TrackOrderPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.orderId as string;
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                // Reusing the public order fetch or account specific one
                // Since user is logged in (account/orders), ideally we check permissions
                // For now reusing the public endpoint for simplicity as per "demo" request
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
        return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
    }

    if (!order) return <div className="p-8">Order not found</div>;

    const steps = [
        { id: "placed", label: "Order Placed", icon: ShoppingBag, completed: true, date: order.createdAt },
        { id: "confirmed", label: "Order Confirmed", icon: Check, completed: ["confirmed", "shipped", "delivered"].includes(order.status), date: null },
        { id: "shipped", label: "Shipped", icon: Truck, completed: ["shipped", "delivered"].includes(order.status), date: null },
        { id: "delivered", label: "Delivered", icon: Package, completed: order.status === "delivered", date: null },
    ];

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => router.push("/app/account/orders")} className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Orders
            </Button>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>Track Order {order.orderNumber}</CardTitle>
                            <CardDescription>Estimated Delivery: 3-5 Business Days</CardDescription>
                        </div>
                        <Badge variant="secondary" className="text-lg">
                            {order.status.toUpperCase()}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted-foreground/20 before:to-transparent">
                        {steps.map((step, index) => (
                            <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                {/* Icon */}
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${step.completed ? "bg-primary border-primary text-primary-foreground" : "bg-background border-muted text-muted-foreground"}`}>
                                    <step.icon className="w-5 h-5" />
                                </div>
                                {/* Content */}
                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border shadow-sm bg-card">
                                    <div className="flex items-center justify-between space-x-2 mb-1">
                                        <div className="font-bold text-foreground">{step.label}</div>
                                        {step.date && <time className="font-caveat font-medium text-indigo-500 text-sm">{new Date(step.date).toLocaleDateString()}</time>}
                                    </div>
                                    <div className="text-muted-foreground text-sm">
                                        {step.completed ? "Completed" : "Pending"}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Order Details</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="font-semibold">Store:</span> {order.store?.name || "Store"}
                        </div>
                        <div>
                            <span className="font-semibold">Payment Method:</span> {order.paymentMethod || "Online"}
                        </div>
                        <div>
                            <span className="font-semibold">Shipping Address:</span>
                            <address className="not-italic mt-1 text-muted-foreground">
                                {order.customerInfo.address.street}<br />
                                {order.customerInfo.address.city}, {order.customerInfo.address.state}<br />
                                {order.customerInfo.address.country}
                            </address>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
