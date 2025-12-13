"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Package,
    User,
    MapPin,
    CheckCircle,
    Clock,
    Store as StoreIcon,
    ArrowLeft,
    Loader2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

interface Order {
    _id: string;
    orderNumber: string;
    storeId: string;
    storeName?: string;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    customerInfo: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
            country: string;
        };
    };
    items: OrderItem[];
    pricing: {
        subtotal: number;
        total: number;
    };
    createdAt: string;
}

export default function OrderListPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("pending");
    const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch("/api/orders");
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

    const handleConfirmDelivery = async (orderId: string) => {
        setProcessingOrderId(orderId);

        try {
            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "delivered" }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Delivery confirmed!");
                // Update local state
                setOrders(prev =>
                    prev.map(order =>
                        order._id === orderId
                            ? { ...order, status: "delivered" }
                            : order
                    )
                );
            } else {
                toast.error(data.error || "Failed to confirm delivery");
            }
        } catch (error) {
            console.error("Error confirming delivery:", error);
            toast.error("Failed to confirm delivery");
        } finally {
            setProcessingOrderId(null);
        }
    };

    // Filter orders by status
    const pendingOrders = orders.filter(o =>
        o.status === "pending_approval" || o.status === "pending"
    );
    const confirmedOrders = orders.filter(o =>
        o.status === "confirmed" || o.status === "processing" || o.status === "shipped"
    );
    const deliveredOrders = orders.filter(o => o.status === "delivered");
    const cancelledOrders = orders.filter(o =>
        o.status === "cancelled" || o.status === "declined"
    );

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
            pending_approval: { label: "Pending Approval", variant: "secondary" },
            pending: { label: "Pending", variant: "secondary" },
            confirmed: { label: "Confirmed", variant: "default" },
            processing: { label: "Processing", variant: "default" },
            shipped: { label: "Shipped", variant: "default" },
            delivered: { label: "Delivered", variant: "default" },
            cancelled: { label: "Cancelled", variant: "destructive" },
            declined: { label: "Declined", variant: "destructive" },
        };

        const config = statusConfig[status] || { label: status, variant: "secondary" };
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    const OrderCard = ({ order, showDeliveryButton = false }: { order: Order; showDeliveryButton?: boolean }) => (
        <Card key={order._id} className="mb-4">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                            {getStatusBadge(order.status)}
                        </div>
                        <CardDescription className="mt-1">
                            {new Date(order.createdAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold">LKR {order.pricing.total.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Cash on Delivery</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Store Name */}
                {order.storeName && (
                    <div className="flex items-center gap-2 text-sm">
                        <StoreIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{order.storeName}</span>
                    </div>
                )}

                {/* Products */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        Products
                    </div>
                    <div className="pl-6 space-y-1">
                        {order.items.map((item, index) => (
                            <div key={index} className="flex justify-between text-sm">
                                <span>{item.name} × {item.quantity}</span>
                                <span>LKR {(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Customer */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <User className="w-4 h-4 text-muted-foreground" />
                        Customer
                    </div>
                    <div className="pl-6 text-sm">
                        <p className="font-medium">
                            {order.customerInfo.firstName} {order.customerInfo.lastName}
                        </p>
                        <p className="text-muted-foreground">{order.customerInfo.phone}</p>
                    </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        Delivery Address
                    </div>
                    <div className="pl-6 text-sm text-muted-foreground">
                        <p>{order.customerInfo.address.street}</p>
                        <p>
                            {order.customerInfo.address.city}, {order.customerInfo.address.state} {order.customerInfo.address.zipCode}
                        </p>
                        <p>{order.customerInfo.address.country}</p>
                    </div>
                </div>

                {/* Actions */}
                {showDeliveryButton && order.status !== "delivered" && (
                    <div className="pt-4 border-t">
                        <Button
                            onClick={() => handleConfirmDelivery(order._id)}
                            disabled={processingOrderId === order._id}
                            className="w-full"
                        >
                            {processingOrderId === order._id ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Confirm Delivery
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.push("/app")} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">Order List</h1>
                <p className="text-muted-foreground mt-1">
                    View and manage all orders across your stores
                </p>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="pending" className="gap-2">
                        <Clock className="w-4 h-4" />
                        Pending ({pendingOrders.length})
                    </TabsTrigger>
                    <TabsTrigger value="confirmed" className="gap-2">
                        <Package className="w-4 h-4" />
                        In Progress ({confirmedOrders.length})
                    </TabsTrigger>
                    <TabsTrigger value="delivered" className="gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Delivered ({deliveredOrders.length})
                    </TabsTrigger>
                    <TabsTrigger value="cancelled">
                        Cancelled ({cancelledOrders.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-4">
                    {pendingOrders.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Clock className="w-16 h-16 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">No pending orders</p>
                            </CardContent>
                        </Card>
                    ) : (
                        pendingOrders.map((order) => (
                            <OrderCard key={order._id} order={order} />
                        ))
                    )}
                </TabsContent>

                <TabsContent value="confirmed" className="mt-4">
                    {confirmedOrders.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Package className="w-16 h-16 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">No orders in progress</p>
                            </CardContent>
                        </Card>
                    ) : (
                        confirmedOrders.map((order) => (
                            <OrderCard key={order._id} order={order} showDeliveryButton />
                        ))
                    )}
                </TabsContent>

                <TabsContent value="delivered" className="mt-4">
                    {deliveredOrders.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <CheckCircle className="w-16 h-16 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">No delivered orders yet</p>
                            </CardContent>
                        </Card>
                    ) : (
                        deliveredOrders.map((order) => (
                            <OrderCard key={order._id} order={order} />
                        ))
                    )}
                </TabsContent>

                <TabsContent value="cancelled" className="mt-4">
                    {cancelledOrders.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Package className="w-16 h-16 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">No cancelled orders</p>
                            </CardContent>
                        </Card>
                    ) : (
                        cancelledOrders.map((order) => (
                            <OrderCard key={order._id} order={order} />
                        ))
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
