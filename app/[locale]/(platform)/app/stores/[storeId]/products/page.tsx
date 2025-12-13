"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowLeft, Plus, Search, MoreVertical, Edit, Trash2, Eye, Package } from "lucide-react";
import { Product } from "@/types";
import { toast } from "sonner";
import Image from "next/image";

export default function ProductsPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [deleting, setDeleting] = useState<string | null>(null);



    useEffect(() => {
        if (searchQuery) {
            const filtered = products.filter(
                (product) =>
                    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    product.sku?.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredProducts(filtered);
        } else {
            setFilteredProducts(products);
        }
    }, [searchQuery, products]);

    const fetchProducts = useCallback(async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}/products`);
            const data = await response.json();

            if (data.success) {
                setProducts(data.data);
                setFilteredProducts(data.data);
            }
        } catch (error) {
            console.error("Error fetching products:", error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    }, [storeId]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleDelete = async (productId: string) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        setDeleting(productId);
        try {
            const response = await fetch(`/api/stores/${storeId}/products/${productId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Product deleted successfully");
                fetchProducts();
            } else {
                toast.error(data.error || "Failed to delete product");
            }
        } catch (error) {
            console.error("Error deleting product:", error);
            toast.error("An error occurred");
        } finally {
            setDeleting(null);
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
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.push(`/app/stores/${storeId}`)} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Store
                </Button>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
                        <p className="text-muted-foreground mt-1">
                            Manage your store products
                        </p>
                    </div>
                    <Button onClick={() => router.push(`/app/stores/${storeId}/products/new`)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                </div>
            </div>

            {/* Search */}
            {products.length > 0 && (
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                        placeholder="Search products by name, description, or SKU..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            )}

            {/* Products Table */}
            {filteredProducts.length === 0 && searchQuery ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Search className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No products found matching "{searchQuery}"</p>
                    </CardContent>
                </Card>
            ) : filteredProducts.length === 0 ? (
                <Card>
                    <CardHeader>
                        <CardTitle>No Products Yet</CardTitle>
                        <CardDescription>
                            Add your first product to start selling
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <Package className="w-16 h-16 text-muted-foreground" />
                            <p className="text-center text-muted-foreground max-w-md">
                                You haven't added any products yet. Click the button below to add your first product!
                            </p>
                            <Button onClick={() => router.push(`/app/stores/${storeId}/products/new`)} size="lg">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Your First Product
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="w-[80px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.map((product) => (
                                    <TableRow key={product._id}>
                                        <TableCell>
                                            <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted">
                                                {product.images?.[0] ? (
                                                    <Image
                                                        src={product.images[0]}
                                                        alt={product.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package className="w-6 h-6 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{product.name}</p>
                                                {product.sku && (
                                                    <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">${product.price.toFixed(2)}</p>
                                                {product.compareAtPrice && (
                                                    <p className="text-sm text-muted-foreground line-through">
                                                        ${product.compareAtPrice.toFixed(2)}
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={product.stock > 0 ? "default" : "destructive"}>
                                                {product.stock} in stock
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={product.isActive ? "default" : "secondary"}>
                                                {product.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            router.push(`/app/stores/${storeId}/products/${product._id}/edit`)
                                                        }
                                                    >
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleDelete(product._id)}
                                                        className="text-destructive"
                                                        disabled={deleting === product._id}
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        {deleting === product._id ? "Deleting..." : "Delete"}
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

            {/* Results Count */}
            {filteredProducts.length > 0 && (
                <p className="text-sm text-muted-foreground text-center">
                    Showing {filteredProducts.length} of {products.length} product{products.length !== 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}
