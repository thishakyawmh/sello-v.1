"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { ArrowLeft, Plus, Search, User, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface Customer {
    _id: string;
    firstName: string;
    lastName?: string;
    email?: string;
    phone?: string;
    totalOrders: number;
    totalSpent: number;
    createdAt: string;
}

export default function CustomersPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [deleting, setDeleting] = useState<string | null>(null);

    const fetchCustomers = useCallback(async () => {
        try {
            let url = `/api/stores/${storeId}/customers`;
            if (searchQuery) {
                url += `?search=${encodeURIComponent(searchQuery)}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                setCustomers(data.data);
            }
        } catch (error) {
            console.error("Error fetching customers:", error);
            toast.error("Failed to load customers");
        } finally {
            setLoading(false);
        }
    }, [storeId, searchQuery]);

    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    const handleDelete = async (customerId: string) => {
        if (!confirm("Are you sure you want to delete this customer?")) return;

        setDeleting(customerId);
        try {
            const response = await fetch(`/api/stores/${storeId}/customers/${customerId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Customer deleted successfully");
                fetchCustomers();
            } else {
                toast.error(data.error || "Failed to delete customer");
            }
        } catch (error) {
            console.error("Error deleting customer:", error);
            toast.error("An error occurred");
        } finally {
            setDeleting(null);
        }
    };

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
                        <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
                        <p className="text-muted-foreground mt-1">
                            Manage your customer profiles and history
                        </p>
                    </div>
                    <Button onClick={() => router.push(`/app/stores/${storeId}/customers/new`)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Customer
                    </Button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                    placeholder="Search customers by name, email, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Customers Table */}
            {customers.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
                        <User className="w-16 h-16 text-muted-foreground" />
                        <p className="text-center text-muted-foreground max-w-md">
                            {searchQuery
                                ? `No customers found matching "${searchQuery}"`
                                : "You haven't added any customers yet."}
                        </p>
                        {!searchQuery && (
                            <Button onClick={() => router.push(`/app/stores/${storeId}/customers/new`)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Your First Customer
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
                                    <TableHead>Name</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Orders</TableHead>
                                    <TableHead>Total Spent</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="w-[80px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.map((customer) => (
                                    <TableRow key={customer._id}>
                                        <TableCell>
                                            <div className="font-medium">
                                                {customer.firstName} {customer.lastName}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {customer.email && <div>{customer.email}</div>}
                                                {customer.phone && <div className="text-muted-foreground">{customer.phone}</div>}
                                            </div>
                                        </TableCell>
                                        <TableCell>{customer.totalOrders}</TableCell>
                                        <TableCell>LKR {customer.totalSpent.toLocaleString()}</TableCell>
                                        <TableCell>{new Date(customer.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() => router.push(`/app/stores/${storeId}/customers/${customer._id}`)}
                                                    >
                                                        <Eye className="w-4 h-4 mr-2" />
                                                        View Profile
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => router.push(`/app/stores/${storeId}/customers/${customer._id}/edit`)}
                                                    >
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleDelete(customer._id)}
                                                        className="text-destructive"
                                                        disabled={deleting === customer._id}
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        {deleting === customer._id ? "Deleting..." : "Delete"}
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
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
