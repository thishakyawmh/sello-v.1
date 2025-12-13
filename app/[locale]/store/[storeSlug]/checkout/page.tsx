"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Truck, Package, AlertCircle, Clock, MapPin, Store, ShieldAlert } from "lucide-react";
import { getActiveDeliveryPartners, DeliveryPartner } from "@/lib/config/delivery-partners";

interface CartItem {
    productId: string;
    storeId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

interface StoreInfo {
    _id: string;
    name: string;
    currency: string;
    sellerPlan?: string;
}

export default function CheckoutPage() {
    const params = useParams();
    const router = useRouter();
    const { user, isLoaded, isSignedIn } = useUser();
    const storeSlug = params.storeSlug as string;
    const locale = (params.locale as string) || 'en';

    const [store, setStore] = useState<StoreInfo | null>(null);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [sellerPlan, setSellerPlan] = useState<string>("free");

    // Delivery partner selection (Enterprise only)
    const [selectedDeliveryPartner, setSelectedDeliveryPartner] = useState<string>("");
    const deliveryPartners = getActiveDeliveryPartners();

    // Form State
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        state: "Western",
        zipCode: "",
        country: "Sri Lanka",
    });

    // Check if Enterprise plan (has 3rd party delivery)
    const hasThirdPartyDelivery = sellerPlan === "enterprise";

    // Check if current user is a seller - sellers cannot checkout
    const isSeller = user?.publicMetadata?.role === "seller";

    useEffect(() => {
        if (isLoaded && !isSignedIn) {
            router.push(`/sign-in?redirect_url=/store/${storeSlug}/checkout`);
            return;
        }

        // Block sellers from checkout
        if (isLoaded && isSignedIn && isSeller) {
            setLoading(false);
            return;
        }

        if (isLoaded && isSignedIn) {
            setFormData(prev => ({
                ...prev,
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                email: user.primaryEmailAddress?.emailAddress || "",
            }));
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoaded, isSignedIn, storeSlug, isSeller]);

    const fetchData = async () => {
        try {
            // 1. Fetch Store with seller plan
            const storeRes = await fetch(`/api/public/store/${storeSlug}`);
            const storeData = await storeRes.json();

            if (!storeData.success) {
                toast.error("Store not found");
                router.push("/");
                return;
            }
            setStore(storeData.data);

            // Get seller plan from store data
            if (storeData.data.sellerPlan) {
                setSellerPlan(storeData.data.sellerPlan);
                // Set default delivery partner for Enterprise
                if (storeData.data.sellerPlan === "enterprise" && deliveryPartners.length > 0) {
                    setSelectedDeliveryPartner(deliveryPartners[0].id);
                }
            }

            // 2. Fetch Cart
            const cartRes = await fetch("/api/cart");
            const cartData = await cartRes.json();

            if (cartData.success) {
                const storeItems = cartData.data.filter((item: CartItem) => item.storeId === storeData.data._id);
                setCartItems(storeItems);

                if (storeItems.length === 0) {
                    toast.error("Your cart is empty for this store");
                    router.push(`/store/${storeSlug}`);
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load checkout data");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const getSelectedPartner = (): DeliveryPartner | undefined => {
        return deliveryPartners.find(p => p.id === selectedDeliveryPartner);
    };

    const calculateTotal = () => {
        const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Delivery fee based on plan
        let deliveryFee = 0;
        if (hasThirdPartyDelivery) {
            const partner = getSelectedPartner();
            deliveryFee = partner?.baseFee || 0;
        }

        return { subtotal, deliveryFee, total: subtotal + deliveryFee };
    };

    const handlePlaceOrder = async () => {
        // Validation
        if (!formData.firstName || !formData.lastName || !formData.address || !formData.phone || !formData.city) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (hasThirdPartyDelivery && !selectedDeliveryPartner) {
            toast.error("Please select a delivery partner");
            return;
        }

        setProcessing(true);
        try {
            const { subtotal, deliveryFee, total } = calculateTotal();
            const partner = getSelectedPartner();

            const response = await fetch("/api/checkout/create-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    storeId: store?._id,
                    items: cartItems,
                    customerInfo: {
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        email: formData.email,
                        phone: formData.phone,
                        address: {
                            street: formData.address,
                            city: formData.city,
                            zipCode: formData.zipCode,
                            state: formData.state,
                            country: formData.country
                        }
                    },
                    pricing: {
                        subtotal,
                        shipping: deliveryFee,
                        discount: 0,
                        tax: 0,
                        total
                    },
                    deliveryPartner: hasThirdPartyDelivery ? partner?.name : "Manual (Seller Managed)",
                    deliveryPartnerId: hasThirdPartyDelivery ? partner?.id : null,
                })
            });

            const data = await response.json();

            if (data.success && data.orderId) {
                // Clear cart items for this store
                await fetch("/api/cart/clear", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ storeId: store?._id })
                });

                // Redirect to order success page
                router.push(`/store/${storeSlug}/order-success?order=${data.orderId}`);
            } else {
                toast.error(data.error || "Failed to place order");
            }
        } catch (error) {
            console.error("Checkout error:", error);
            toast.error("Something went wrong");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    // Show message for sellers - they cannot checkout
    if (isSeller) {
        return (
            <div className="min-h-screen bg-muted/30 py-8">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Card className="border-destructive/50">
                        <CardHeader className="text-center">
                            <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                                <ShieldAlert className="w-8 h-8 text-destructive" />
                            </div>
                            <CardTitle className="text-2xl">Checkout Not Available</CardTitle>
                            <CardDescription className="text-base mt-2">
                                Seller accounts cannot place orders on the platform.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <Store className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium text-amber-800 dark:text-amber-200">
                                            You&apos;re signed in as a Seller
                                        </p>
                                        <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                                            Your seller account is designed for managing your stores, products, and orders.
                                            To shop on Sello stores, please create a separate customer account.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => router.push(`/store/${storeSlug}`)}
                                >
                                    Back to Store
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={() => router.push('/app')}
                                >
                                    <Store className="w-4 h-4 mr-2" />
                                    Go to Seller Dashboard
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (!store) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const { subtotal, deliveryFee, total } = calculateTotal();

    return (
        <div className="min-h-screen bg-muted/30 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold mb-2">Checkout</h1>
                <p className="text-muted-foreground mb-8">Complete your order from {store.name}</p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Forms */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Delivery Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5" />
                                    Delivery Address
                                </CardTitle>
                                <CardDescription>
                                    Enter your delivery address
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name *</Label>
                                        <Input
                                            id="firstName"
                                            value={formData.firstName}
                                            onChange={handleInputChange}
                                            placeholder="John"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name *</Label>
                                        <Input
                                            id="lastName"
                                            value={formData.lastName}
                                            onChange={handleInputChange}
                                            placeholder="Doe"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        type="email"
                                        placeholder="john@example.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number *</Label>
                                    <Input
                                        id="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="077 123 4567"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Street Address *</Label>
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        placeholder="123 Main St, Apartment 4B"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="city">City *</Label>
                                        <Input
                                            id="city"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            placeholder="Colombo"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="zipCode">Zip Code</Label>
                                        <Input
                                            id="zipCode"
                                            value={formData.zipCode}
                                            onChange={handleInputChange}
                                            placeholder="10100"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Delivery Method - Different UI based on plan */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Truck className="w-5 h-5" />
                                    Delivery Method
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {hasThirdPartyDelivery ? (
                                    /* Enterprise: 3rd Party Delivery Selection */
                                    <div className="space-y-4">
                                        <p className="text-sm text-muted-foreground">
                                            Choose your preferred delivery partner
                                        </p>
                                        <RadioGroup
                                            value={selectedDeliveryPartner}
                                            onValueChange={setSelectedDeliveryPartner}
                                            className="grid gap-3"
                                        >
                                            {deliveryPartners.map((partner) => (
                                                <div
                                                    key={partner.id}
                                                    className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-all ${selectedDeliveryPartner === partner.id
                                                        ? "border-primary bg-primary/5"
                                                        : "border-border hover:border-primary/50"
                                                        }`}
                                                    onClick={() => setSelectedDeliveryPartner(partner.id)}
                                                >
                                                    <RadioGroupItem value={partner.id} id={partner.id} />
                                                    <div className="flex-1">
                                                        <Label
                                                            htmlFor={partner.id}
                                                            className="font-medium cursor-pointer"
                                                        >
                                                            {partner.name}
                                                        </Label>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Clock className="w-3 h-3 text-muted-foreground" />
                                                            <span className="text-xs text-muted-foreground">
                                                                {partner.estimatedDays}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-semibold">
                                                            LKR {partner.baseFee.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </div>
                                ) : (
                                    /* Business: Seller Managed Delivery */
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                                <Package className="w-5 h-5 text-primary" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium">Seller Managed Delivery</p>
                                                <p className="text-sm text-muted-foreground">
                                                    The seller will arrange delivery after order confirmation
                                                </p>
                                            </div>
                                            <Badge variant="secondary">Free</Badge>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Payment Method - COD */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Method</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                        <Package className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">Cash on Delivery</p>
                                        <p className="text-sm text-muted-foreground">
                                            Pay when your order is delivered
                                        </p>
                                    </div>
                                    <Badge variant="secondary">Selected</Badge>
                                </div>
                                <div className="flex items-start gap-2 mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-800 dark:text-amber-200">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm">
                                        Your order will be confirmed by the seller.
                                        You'll receive an email notification once confirmed.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Order Summary */}
                    <div className="space-y-6 lg:sticky lg:top-24 h-fit">
                        <Card className="shadow-lg border-primary/20">
                            <CardHeader className="bg-muted/50">
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-4">
                                {/* Items */}
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                    {cartItems.map((item) => (
                                        <div key={item.productId} className="flex justify-between text-sm">
                                            <span className="flex-1">
                                                <span className="font-medium">{item.quantity}×</span> {item.name}
                                            </span>
                                            <span className="font-medium">
                                                {store.currency} {(item.price * item.quantity).toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <Separator />

                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>{store.currency} {subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Delivery</span>
                                        {hasThirdPartyDelivery ? (
                                            <span>{store.currency} {deliveryFee.toLocaleString()}</span>
                                        ) : (
                                            <span className="text-green-600">Arranged by seller</span>
                                        )}
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span>{store.currency} {total.toLocaleString()}</span>
                                </div>

                                <Button
                                    className="w-full mt-6"
                                    size="lg"
                                    onClick={handlePlaceOrder}
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Placing Order...
                                        </>
                                    ) : (
                                        <>
                                            <Package className="w-4 h-4 mr-2" />
                                            Place Order (COD)
                                        </>
                                    )}
                                </Button>
                                <p className="text-xs text-center text-muted-foreground mt-2">
                                    By placing this order, you agree to pay on delivery
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
