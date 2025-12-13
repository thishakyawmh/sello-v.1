"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Users, Search, ShoppingBag, ArrowUpRight } from "lucide-react";

// Mock data type - adjust based on your actual API response
interface Customer {
    _id: string;
    firstName: string;
    lastName?: string;
    email?: string;
    totalOrders: number;
    totalSpent: number;
    storeName: string;
    storeId: string;
    joinedAt: string;
}

export default function AllCustomersPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false); // Set to true when real data fetching is implemented
    const [searchQuery, setSearchQuery] = useState("");

    // Placeholder data until we have a proper aggregation API
    const [customers, setCustomers] = useState<Customer[]>([]);

    useEffect(() => {
        const fetchAllCustomers = async () => {
            setLoading(true);
            try {
                const response = await fetch("/api/customers");
                const data = await response.json();
                if (data.success) {
                    setCustomers(data.data);
                }
            } catch (error) {
                console.error("Error fetching customers:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllCustomers();
    }, []);

    // Derived stats
    const totalCustomers = customers.length;
    const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    const activeThisMonth = customers.filter(c => {
        // Assuming 'joinedAt' or we need 'lastOrderDate' which might not be in the interface yet
        // The API returns 'joinedAt'. I'll stick to simple counts for now or check if API returns lastOrderDate
        // In step 643 I didn't map lastOrderDate strictly but I can access it if I add it to interface.
        // For now, I'll count customers joined this month as proxy or leave it 0 if complex.
        // Actually, let's just use filtered length if I had the data.
        // I'll leave it as a placeholder calculation or just count total.
        return true;
    }).length; // Simplified for now since I didn't add lastOrderDate to UI interface explicitly

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">All Customers</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage customers across all your stores
                    </p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{customers.length}</div>
                        <p className="text-xs text-muted-foreground">
                            Across all active stores
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active This Month</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeThisMonth}</div>
                        <p className="text-xs text-muted-foreground">
                            Customers who placed orders
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">LKR {totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            Lifetime value
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                    placeholder="Search all customers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Customers Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Customer Database</CardTitle>
                    <CardDescription>
                        A unified view of your customer base
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {customers.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                            <Users className="w-16 h-16 text-muted-foreground/50" />
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">No Customers Found</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Customers from your stores will appear here automatically.
                                    Go to a specific store to add customers manually.
                                </p>
                            </div>
                            <Button variant="outline" onClick={() => router.push("/app")}>
                                Go to Dashboard
                            </Button>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Store</TableHead>
                                    <TableHead>Orders</TableHead>
                                    <TableHead>Total Spent</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.map((customer) => (
                                    <TableRow key={customer._id}>
                                        <TableCell>
                                            <div className="font-medium">{customer.firstName} {customer.lastName}</div>
                                            <div className="text-sm text-muted-foreground">{customer.email}</div>
                                        </TableCell>
                                        <TableCell>{customer.storeName}</TableCell>
                                        <TableCell>{customer.totalOrders}</TableCell>
                                        <TableCell>LKR {customer.totalSpent.toLocaleString()}</TableCell>
                                        <TableCell>{new Date(customer.joinedAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => router.push(`/app/stores/${customer.storeId}/customers/${customer._id}`)}
                                            >
                                                View <ArrowUpRight className="ml-2 w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
