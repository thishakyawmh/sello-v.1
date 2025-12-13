"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Search, Store, Eye, Ban, CheckCircle, MoreVertical, ExternalLink } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";

interface StoreData {
    _id: string;
    name: string;
    slug: string;
    description: string;
    logo?: string;
    sellerId: string;
    sellerEmail: string;
    isActive: boolean;
    currency: string;
    productCount?: number;
    orderCount?: number;
    revenue?: number;
    createdAt: string;
}

export default function AdminStoresPage() {
    const [stores, setStores] = useState<StoreData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    useEffect(() => {
        fetchStores();
    }, []);

    const fetchStores = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/admin/stores');
            if (!response.ok) throw new Error('Failed to fetch stores');
            const data = await response.json();
            setStores(data.stores || []);
        } catch (error) {
            console.error('Error fetching stores:', error);
            toast.error('Failed to load stores');
        } finally {
            setLoading(false);
        }
    };

    const toggleStoreStatus = async (storeId: string, currentStatus: boolean) => {
        try {
            const response = await fetch(`/api/admin/stores/${storeId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !currentStatus })
            });

            if (!response.ok) throw new Error('Failed to update store');

            toast.success(`Store ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
            fetchStores();
        } catch (error) {
            console.error('Error updating store:', error);
            toast.error('Failed to update store status');
        }
    };

    const deleteStore = async (storeId: string) => {
        if (!confirm('Are you sure you want to delete this store? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/stores/${storeId}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Failed to delete store');

            toast.success('Store deleted successfully');
            fetchStores();
        } catch (error) {
            console.error('Error deleting store:', error);
            toast.error('Failed to delete store');
        }
    };

    const filteredStores = stores.filter(store => {
        const matchesSearch =
            store.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            store.slug?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            store.sellerEmail?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'active' && store.isActive) ||
            (statusFilter === 'inactive' && !store.isActive);

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Stores Management</h1>
                <p className="text-muted-foreground">Manage all platform stores</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stores.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Active Stores</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stores.filter(s => s.isActive).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Inactive Stores</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stores.filter(s => !s.isActive).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stores.reduce((sum, store) => sum + (store.productCount || 0), 0)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Stores Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Stores</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search stores..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Stores</SelectItem>
                                <SelectItem value="active">Active Only</SelectItem>
                                <SelectItem value="inactive">Inactive Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {loading ? (
                        <div className="text-center py-8">Loading...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Store</TableHead>
                                    <TableHead>Owner</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Products</TableHead>
                                    <TableHead>Orders</TableHead>
                                    <TableHead>Revenue</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredStores.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No stores found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredStores.map((store) => (
                                        <TableRow key={store._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {store.logo ? (
                                                        <img
                                                            src={store.logo}
                                                            alt={store.name}
                                                            className="h-10 w-10 rounded-lg object-cover"
                                                        />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                                            <Store className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-medium">{store.name}</p>
                                                        <p className="text-xs text-muted-foreground">/{store.slug}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-muted-foreground">
                                                    {store.sellerEmail}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {store.isActive ? (
                                                    <Badge variant="default" className="gap-1">
                                                        <CheckCircle className="h-3 w-3" />
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="gap-1">
                                                        <Ban className="h-3 w-3" />
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>{store.productCount || 0}</TableCell>
                                            <TableCell>{store.orderCount || 0}</TableCell>
                                            <TableCell>
                                                {store.currency} {(store.revenue || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-muted-foreground">
                                                    {new Date(store.createdAt).toLocaleDateString()}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/en/store/${store.slug}`} target="_blank">
                                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                                View Storefront
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/en/app/stores/${store._id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View Details
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => toggleStoreStatus(store._id, store.isActive)}
                                                        >
                                                            {store.isActive ? (
                                                                <>
                                                                    <Ban className="mr-2 h-4 w-4" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle className="mr-2 h-4 w-4" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => deleteStore(store._id)}
                                                            className="text-destructive"
                                                        >
                                                            Delete Store
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
