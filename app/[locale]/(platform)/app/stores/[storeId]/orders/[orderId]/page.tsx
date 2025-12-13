"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
    ArrowLeft,
    Calendar,
    CreditCard,
    MapPin,
    Package,
    Printer,
    Trash2,
    User,
    Mail,
    Phone,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface Order {
    _id: string;
    orderNumber: string;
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
    items: {
        productId: string;
        name: string;
        price: number;
        quantity: number;
        image?: string;
    }[];
    pricing: {
        subtotal: number;
        discount: number;
        shipping: number;
        tax: number;
        total: number;
    };
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    notes?: string;
    timeline: {
        status: string;
        date: string;
        note?: string;
    }[];
    createdAt: string;
}

export default function OrderDetailPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;
    const orderId = params.orderId as string;

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId]);

    const fetchOrder = async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}/orders/${orderId}`);
            const data = await response.json();

            if (data.success) {
                setOrder(data.data);
            } else {
                toast.error("Order not found");
                router.push(`/app/stores/${storeId}/orders`);
            }
        } catch (error) {
            console.error("Error fetching order:", error);
            toast.error("Failed to load order");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (field: "status" | "paymentStatus", value: string) => {
        if (!order) return;

        setUpdating(true);
        try {
            const response = await fetch(`/api/stores/${storeId}/orders/${orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ [field]: value }),
            });

            const data = await response.json();

            if (data.success) {
                setOrder(data.data);
                toast.success(`${field === "status" ? "Order" : "Payment"} status updated`);
            } else {
                toast.error("Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("An error occurred");
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this order? This cannot be undone.")) return;

        try {
            const response = await fetch(`/api/stores/${storeId}/orders/${orderId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Order deleted successfully");
                router.push(`/app/stores/${storeId}/orders`);
            } else {
                toast.error("Failed to delete order");
            }
        } catch (error) {
            console.error("Error deleting order:", error);
            toast.error("An error occurred");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending": return "bg-yellow-100 text-yellow-800";
            case "confirmed": return "bg-blue-100 text-blue-800";
            case "processing": return "bg-purple-100 text-purple-800";
            case "shipped": return "bg-indigo-100 text-indigo-800";
            case "delivered": return "bg-green-100 text-green-800";
            case "cancelled": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <Button
                        variant="ghost"
                        onClick={() => router.push(`/app/stores/${storeId}/orders`)}
                        className="mb-2 pl-0 hover:pl-0"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Orders
                    </Button>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold tracking-tight">{order.orderNumber}</h1>
                        <Badge className={getStatusColor(order.status)} variant="secondary">
                            {order.status}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                        Placed on {new Date(order.createdAt).toLocaleString()}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.open(`/invoice/${orderId}`, "_blank")}>
                        <Printer className="w-4 h-4 mr-2" />
                        Print Invoice
                    </Button>
                    <Button variant="destructive" size="icon" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Order Items & Timeline */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Items */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Items</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex items-center gap-4">
                                        <div className="relative w-16 h-16 rounded overflow-hidden bg-muted border">
                                            {item.image ? (
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Package className="w-6 h-6 text-muted-foreground" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">{item.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                LKR {item.price.toLocaleString()} x {item.quantity}
                                            </p>
                                        </div>
                                        <div className="text-right font-medium">
                                            LKR {(item.price * item.quantity).toLocaleString()}
                                        </div>
                                    </div>
                                ))}

                                <Separator className="my-4" />

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>LKR {order.pricing.subtotal.toLocaleString()}</span>
                                    </div>
                                    {order.pricing.discount > 0 && (
                                        <div className="flex justify-between text-sm text-green-600">
                                            <span>Discount</span>
                                            <span>- LKR {order.pricing.discount.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {order.pricing.shipping > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Shipping</span>
                                            <span>LKR {order.pricing.shipping.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {order.pricing.tax > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Tax</span>
                                            <span>LKR {order.pricing.tax.toLocaleString()}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold text-lg pt-2 border-t">
                                        <span>Total</span>
                                        <span>LKR {order.pricing.total.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Timeline */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Timeline</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6 border-l-2 border-muted pl-4 ml-2">
                                {order.timeline.slice().reverse().map((event, index) => (
                                    <div key={index} className="relative">
                                        <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-primary" />
                                        <p className="font-medium capitalize">{event.status}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(event.date).toLocaleString()}
                                        </p>
                                        {event.note && (
                                            <p className="text-sm text-muted-foreground mt-1">{event.note}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Customer & Status */}
                <div className="space-y-6">
                    {/* Status Management */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fulfillment Status</label>
                                <Select
                                    value={order.status}
                                    onValueChange={(val) => updateStatus("status", val)}
                                    disabled={updating}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="processing">Processing</SelectItem>
                                        <SelectItem value="shipped">Shipped</SelectItem>
                                        <SelectItem value="delivered">Delivered</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Payment Status</label>
                                <Select
                                    value={order.paymentStatus}
                                    onValueChange={(val) => updateStatus("paymentStatus", val)}
                                    disabled={updating}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                        <SelectItem value="refunded">Refunded</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Customer Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Customer</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                    <User className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-medium">
                                        {order.customerInfo.firstName} {order.customerInfo.lastName}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {order.items.length} orders
                                    </p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                    <a href={`mailto:${order.customerInfo.email}`} className="hover:underline">
                                        {order.customerInfo.email}
                                    </a>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                    <a href={`tel:${order.customerInfo.phone}`} className="hover:underline">
                                        {order.customerInfo.phone}
                                    </a>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <p className="font-medium text-sm flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    Shipping Address
                                </p>
                                <div className="text-sm text-muted-foreground pl-6">
                                    <p>{order.customerInfo.address.street}</p>
                                    <p>
                                        {order.customerInfo.address.city}, {order.customerInfo.address.state}
                                    </p>
                                    <p>
                                        {order.customerInfo.address.zipCode}, {order.customerInfo.address.country}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notes */}
                    {order.notes && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Notes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{order.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
