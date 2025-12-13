"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ArrowLeft, Plus, Search, ShoppingCart, Filter,
    CheckCircle, XCircle, Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Order {
    _id: string;
    orderNumber: string;
    customerInfo: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
    };
    pricing: {
        total: number;
    };
    status: string;
    paymentStatus: string;
    items: { length: number };
    createdAt: string;
}

export default function OrdersPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);



    const fetchOrders = useCallback(async () => {
        try {
            let url = `/api/stores/${storeId}/orders?`;
            if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
            if (statusFilter && statusFilter !== "all") url += `status=${statusFilter}&`;

            const response = await fetch(url);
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
    }, [storeId, searchQuery, statusFilter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleApproveOrder = async (orderId: string) => {
        setProcessingOrderId(orderId);
        try {
            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "confirmed", note: "Order approved by seller" })
            });
            const data = await response.json();
            if (data.success) {
                toast.success("Order approved! Customer will be notified.");
                fetchOrders();
            } else {
                toast.error("Failed to approve order");
            }
        } catch (error) {
            console.error("Error approving order:", error);
            toast.error("Error approving order");
        } finally {
            setProcessingOrderId(null);
        }
    };

    const handleDeclineOrder = async (orderId: string) => {
        setProcessingOrderId(orderId);
        try {
            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "declined", note: "Order declined by seller" })
            });
            const data = await response.json();
            if (data.success) {
                toast.success("Order declined. Customer will be notified.");
                fetchOrders();
            } else {
                toast.error("Failed to decline order");
            }
        } catch (error) {
            console.error("Error declining order:", error);
            toast.error("Error declining order");
        } finally {
            setProcessingOrderId(null);
        }
    };

    const getStatusBadge = (status: string) => {
        const config: Record<string, { label: string; className: string }> = {
            pending_approval: { label: "Pending Approval", className: "bg-amber-100 text-amber-800" },
            pending: { label: "Pending", className: "bg-yellow-100 text-yellow-800" },
            confirmed: { label: "Confirmed", className: "bg-blue-100 text-blue-800" },
            processing: { label: "Processing", className: "bg-purple-100 text-purple-800" },
            shipped: { label: "Shipped", className: "bg-indigo-100 text-indigo-800" },
            delivered: { label: "Delivered", className: "bg-green-100 text-green-800" },
            cancelled: { label: "Cancelled", className: "bg-red-100 text-red-800" },
            declined: { label: "Declined", className: "bg-red-100 text-red-800" },
        };
        const c = config[status] || { label: status, className: "bg-gray-100 text-gray-800" };
        return <Badge className={c.className} variant="secondary">{c.label}</Badge>;
    };

    // Check if order needs approval action
    const needsApproval = (status: string) =>
        status === "pending_approval" || status === "pending";

    if (loading && !searchQuery) {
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
                <Button variant="ghost" onClick={() => router.push(`/app/stores/${storeId}`)} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Store
                </Button>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
                        <p className="text-muted-foreground mt-1">
                            Manage and track your customer orders
                        </p>
                    </div>
                    <Button onClick={() => router.push(`/app/stores/${storeId}/orders/new`)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Order
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                        placeholder="Search by order #, customer name, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                        <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending_approval">Pending Approval</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="declined">Declined</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Orders Table - No Payment column (COD only) */}
            {orders.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
                        <ShoppingCart className="w-16 h-16 text-muted-foreground" />
                        <p className="text-center text-muted-foreground max-w-md">
                            {searchQuery || statusFilter !== "all"
                                ? "No orders found matching your filters"
                                : "No orders yet. Orders will appear here when customers make purchases."}
                        </p>
                        {!searchQuery && statusFilter === "all" && (
                            <Button onClick={() => router.push(`/app/stores/${storeId}/orders/new`)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create Manual Order
                            </Button>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-center">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order) => (
                                    <TableRow key={order._id}>
                                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {order.customerInfo.firstName} {order.customerInfo.lastName}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {order.customerInfo.phone}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getStatusBadge(order.status)}
                                        </TableCell>
                                        <TableCell>{order.items.length} items</TableCell>
                                        <TableCell className="text-right font-medium">
                                            LKR {order.pricing.total.toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-center gap-1">
                                                {needsApproval(order.status) && (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                                            onClick={() => handleApproveOrder(order._id)}
                                                            disabled={processingOrderId === order._id}
                                                        >
                                                            {processingOrderId === order._id ? (
                                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                            ) : (
                                                                <>
                                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                                    Approve
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                            onClick={() => handleDeclineOrder(order._id)}
                                                            disabled={processingOrderId === order._id}
                                                        >
                                                            <XCircle className="w-4 h-4 mr-1" />
                                                            Decline
                                                        </Button>
                                                    </>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => router.push(`/app/stores/${storeId}/orders/${order._id}`)}
                                                >
                                                    View
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
