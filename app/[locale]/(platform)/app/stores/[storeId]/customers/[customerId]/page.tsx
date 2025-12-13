"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Edit, Mail, Phone, MapPin, ShoppingBag, Calendar, MessageCircle } from "lucide-react";
import { toast } from "sonner";

interface Customer {
    _id: string;
    firstName: string;
    lastName?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    address?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    tags: string[];
    notes: string;
    totalOrders: number;
    totalSpent: number;
    createdAt: string;
}

interface Order {
    _id: string;
    orderNumber: string;
    pricing: {
        total: number;
    };
    status: string;
    paymentStatus: string;
    createdAt: string;
    items: { length: number };
}

export default function CustomerDetailPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;
    const customerId = params.customerId as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCustomerData = useCallback(async () => {
        try {
            // Fetch customer details
            const customerRes = await fetch(`/api/stores/${storeId}/customers/${customerId}`);
            const customerData = await customerRes.json();

            if (customerData.success) {
                setCustomer(customerData.data);
            } else {
                toast.error("Customer not found");
                router.push(`/app/stores/${storeId}/customers`);
                return;
            }

            // Fetch customer orders
            const ordersRes = await fetch(`/api/stores/${storeId}/orders?customerId=${customerId}`);
            const ordersData = await ordersRes.json();

            if (ordersData.success) {
                setOrders(ordersData.data);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load customer data");
        } finally {
            setLoading(false);
        }
    }, [storeId, customerId, router]);

    useEffect(() => {
        fetchCustomerData();
    }, [fetchCustomerData]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!customer) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/app/stores/${storeId}/customers`)}
                    className="mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Customers
                </Button>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {customer.firstName} {customer.lastName}
                        </h1>
                        <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>Customer since {new Date(customer.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <Button onClick={() => router.push(`/app/stores/${storeId}/customers/${customerId}/edit`)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Customer Profile */}
                <div className="md:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {customer.email && (
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                    <a href={`mailto:${customer.email}`} className="hover:underline">
                                        {customer.email}
                                    </a>
                                </div>
                            )}
                            {customer.phone && (
                                <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                    <a href={`tel:${customer.phone}`} className="hover:underline">
                                        {customer.phone}
                                    </a>
                                </div>
                            )}
                            {customer.whatsapp && (
                                <div className="flex items-center gap-3">
                                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                                    <a
                                        href={`https://wa.me/${customer.whatsapp.replace(/[^0-9]/g, "")}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:underline"
                                    >
                                        {customer.whatsapp}
                                    </a>
                                </div>
                            )}
                            {customer.address?.street && (
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                                    <div>
                                        <p>{customer.address.street}</p>
                                        <p>
                                            {customer.address.city}, {customer.address.state} {customer.address.zipCode}
                                        </p>
                                        <p>{customer.address.country}</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Overview</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Total Orders</span>
                                <span className="font-bold">{customer.totalOrders}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">Total Spent</span>
                                <span className="font-bold">LKR {customer.totalSpent.toLocaleString()}</span>
                            </div>
                            {customer.tags && customer.tags.length > 0 && (
                                <div className="pt-4 border-t">
                                    <p className="text-sm font-medium mb-2">Tags</p>
                                    <div className="flex flex-wrap gap-2">
                                        {customer.tags.map((tag, index) => (
                                            <Badge key={index} variant="secondary">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {customer.notes && (
                                <div className="pt-4 border-t">
                                    <p className="text-sm font-medium mb-2">Notes</p>
                                    <p className="text-sm text-muted-foreground">{customer.notes}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Order History */}
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order History</CardTitle>
                            <CardDescription>Recent orders from this customer</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {orders.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                    <ShoppingBag className="w-12 h-12 text-muted-foreground" />
                                    <p className="text-muted-foreground">No orders found for this customer</p>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Order</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Payment</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {orders.map((order) => (
                                            <TableRow
                                                key={order._id}
                                                className="cursor-pointer hover:bg-muted/50"
                                                onClick={() => router.push(`/app/stores/${storeId}/orders/${order._id}`)}
                                            >
                                                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                                                <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">
                                                        {order.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">
                                                        {order.paymentStatus}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    LKR {order.pricing.total.toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
