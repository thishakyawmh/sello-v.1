"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, Plus, Search, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface Product {
    _id: string;
    name: string;
    price: number;
    stock: number;
    images: string[];
    sku?: string;
}

interface Customer {
    _id: string;
    firstName: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
}

interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    maxStock: number;
}

export default function NewOrderPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [productSearch, setProductSearch] = useState("");

    // Form State
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
    const [customerInfo, setCustomerInfo] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: {
            street: "",
            city: "",
            state: "",
            zipCode: "",
            country: "Sri Lanka",
        },
    });

    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [pricing, setPricing] = useState({
        discount: 0,
        shipping: 0,
        tax: 0,
    });

    const [orderDetails, setOrderDetails] = useState({
        status: "pending",
        paymentStatus: "pending",
        paymentMethod: "cod",
        notes: "",
    });

    useEffect(() => {
        fetchProducts();
        fetchCustomers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storeId]);

    const fetchProducts = async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}/products?limit=100`);
            const data = await response.json();
            if (data.success) setProducts(data.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}/customers?limit=100`);
            const data = await response.json();
            if (data.success) setCustomers(data.data);
        } catch (error) {
            console.error("Error fetching customers:", error);
        }
    };

    const handleCustomerSelect = (customerId: string) => {
        if (customerId === "new") {
            setSelectedCustomerId("");
            setCustomerInfo({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                address: { street: "", city: "", state: "", zipCode: "", country: "Sri Lanka" },
            });
            return;
        }

        const customer = customers.find((c) => c._id === customerId);
        if (customer) {
            setSelectedCustomerId(customerId);
            setCustomerInfo({
                firstName: customer.firstName,
                lastName: customer.lastName || "",
                email: customer.email || "",
                phone: customer.phone || "",
                address: {
                    street: customer.address?.street || "",
                    city: customer.address?.city || "",
                    state: customer.address?.state || "",
                    zipCode: customer.address?.zipCode || "",
                    country: customer.address?.country || "Sri Lanka",
                },
            });
        }
    };

    const addProductToOrder = (product: Product) => {
        const existingItem = orderItems.find((item) => item.productId === product._id);

        if (existingItem) {
            if (existingItem.quantity < product.stock) {
                updateQuantity(product._id, existingItem.quantity + 1);
            } else {
                toast.error(`Only ${product.stock} items available in stock`);
            }
        } else {
            setOrderItems([
                ...orderItems,
                {
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                    image: product.images[0],
                    maxStock: product.stock,
                },
            ]);
        }
        setProductSearch(""); // Clear search to close dropdown if we were using one
    };

    const updateQuantity = (productId: string, quantity: number) => {
        if (quantity < 1) return;

        setOrderItems(
            orderItems.map((item) => {
                if (item.productId === productId) {
                    if (quantity > item.maxStock) {
                        toast.error(`Only ${item.maxStock} items available`);
                        return item;
                    }
                    return { ...item, quantity };
                }
                return item;
            })
        );
    };

    const removeOrderItem = (productId: string) => {
        setOrderItems(orderItems.filter((item) => item.productId !== productId));
    };

    const calculateSubtotal = () => {
        return orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        return subtotal - pricing.discount + pricing.shipping + pricing.tax;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (orderItems.length === 0) {
            toast.error("Please add at least one product to the order");
            return;
        }

        if (!customerInfo.firstName || !customerInfo.phone) {
            toast.error("Customer name and phone are required");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                customerId: selectedCustomerId || undefined,
                customerInfo,
                items: orderItems.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })),
                ...pricing,
                ...orderDetails,
            };

            const response = await fetch(`/api/stores/${storeId}/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Order created successfully!");
                router.push(`/app/stores/${storeId}/orders`);
            } else {
                toast.error(data.error || "Failed to create order");
            }
        } catch (error) {
            console.error("Error creating order:", error);
            toast.error("An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(productSearch.toLowerCase())
    );

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/app/stores/${storeId}/orders`)}
                    className="mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Orders
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">Create Manual Order</h1>
                <p className="text-muted-foreground mt-1">
                    Create a new order for a customer manually
                </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Customer & Products */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Customer Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Customer Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Select Customer</Label>
                                <Select onValueChange={handleCustomerSelect}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Search or select a customer..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new">+ Create New Customer</SelectItem>
                                        {customers.map((c) => (
                                            <SelectItem key={c._id} value={c._id}>
                                                {c.firstName} {c.lastName} ({c.phone})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name *</Label>
                                    <Input
                                        id="firstName"
                                        value={customerInfo.firstName}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input
                                        id="lastName"
                                        value={customerInfo.lastName}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={customerInfo.email}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone *</Label>
                                    <Input
                                        id="phone"
                                        value={customerInfo.phone}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="street">Street Address</Label>
                                <Input
                                    id="street"
                                    value={customerInfo.address.street}
                                    onChange={(e) =>
                                        setCustomerInfo({
                                            ...customerInfo,
                                            address: { ...customerInfo.address, street: e.target.value },
                                        })
                                    }
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        value={customerInfo.address.city}
                                        onChange={(e) =>
                                            setCustomerInfo({
                                                ...customerInfo,
                                                address: { ...customerInfo.address, city: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="zipCode">Postal Code</Label>
                                    <Input
                                        id="zipCode"
                                        value={customerInfo.address.zipCode}
                                        onChange={(e) =>
                                            setCustomerInfo({
                                                ...customerInfo,
                                                address: { ...customerInfo.address, zipCode: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Products Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Items</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search products to add..."
                                    value={productSearch}
                                    onChange={(e) => setProductSearch(e.target.value)}
                                    className="pl-10"
                                />
                                {productSearch && (
                                    <div className="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-md max-h-60 overflow-auto">
                                        {filteredProducts.length === 0 ? (
                                            <div className="p-2 text-sm text-muted-foreground text-center">
                                                No products found
                                            </div>
                                        ) : (
                                            filteredProducts.map((product) => (
                                                <div
                                                    key={product._id}
                                                    className="flex items-center gap-3 p-2 hover:bg-accent cursor-pointer"
                                                    onClick={() => addProductToOrder(product)}
                                                >
                                                    <div className="relative w-8 h-8 rounded overflow-hidden bg-muted">
                                                        {product.images[0] && (
                                                            <Image
                                                                src={product.images[0]}
                                                                alt={product.name}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium">{product.name}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            LKR {product.price} • {product.stock} in stock
                                                        </p>
                                                    </div>
                                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                                        <Plus className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Selected Items List */}
                            <div className="space-y-3">
                                {orderItems.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                                        No items added yet
                                    </div>
                                ) : (
                                    orderItems.map((item) => (
                                        <div
                                            key={item.productId}
                                            className="flex items-center gap-4 p-3 border rounded-lg"
                                        >
                                            <div className="relative w-12 h-12 rounded overflow-hidden bg-muted">
                                                {item.image && (
                                                    <Image
                                                        src={item.image}
                                                        alt={item.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    LKR {item.price.toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    max={item.maxStock}
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        updateQuantity(item.productId, parseInt(e.target.value) || 1)
                                                    }
                                                    className="w-16 h-8"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-destructive"
                                                    onClick={() => removeOrderItem(item.productId)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Pricing & Status */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span>Subtotal</span>
                                <span>LKR {calculateSubtotal().toLocaleString()}</span>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Discount</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={pricing.discount}
                                    onChange={(e) => setPricing({ ...pricing, discount: parseFloat(e.target.value) || 0 })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Shipping</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={pricing.shipping}
                                    onChange={(e) => setPricing({ ...pricing, shipping: parseFloat(e.target.value) || 0 })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Tax</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={pricing.tax}
                                    onChange={(e) => setPricing({ ...pricing, tax: parseFloat(e.target.value) || 0 })}
                                />
                            </div>

                            <div className="pt-4 border-t flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>LKR {calculateTotal().toLocaleString()}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Order Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Order Status</Label>
                                <Select
                                    value={orderDetails.status}
                                    onValueChange={(val) => setOrderDetails({ ...orderDetails, status: val })}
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
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Payment Status</Label>
                                <Select
                                    value={orderDetails.paymentStatus}
                                    onValueChange={(val) => setOrderDetails({ ...orderDetails, paymentStatus: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Payment Method</Label>
                                <Select
                                    value={orderDetails.paymentMethod}
                                    onValueChange={(val) => setOrderDetails({ ...orderDetails, paymentMethod: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cod">Cash on Delivery</SelectItem>
                                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="card">Credit/Debit Card</SelectItem>
                                        <SelectItem value="cash">Cash</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Notes</Label>
                                <Textarea
                                    placeholder="Order notes..."
                                    value={orderDetails.notes}
                                    onChange={(e) => setOrderDetails({ ...orderDetails, notes: e.target.value })}
                                />
                            </div>

                            <Button type="submit" className="w-full" size="lg" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating Order...
                                    </>
                                ) : (
                                    "Create Order"
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </div>
    );
}
