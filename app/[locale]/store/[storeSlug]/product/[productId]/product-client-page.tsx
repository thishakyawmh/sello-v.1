"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    ArrowLeft,
    ShoppingCart,
    MessageCircle,
    Package,
    Check,
    Minus,
    Plus,
    Loader2,
    Phone
} from "lucide-react";
import Image from "next/image";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Product, ProductVariant } from "@/types";
import { PlanType, usesWhatsAppOrdering, hasMessaging, hasOrderManagement } from "@/lib/config/pricing";
import { formatWhatsAppMessage, generateWhatsAppUrl } from "@/lib/plan-utils";
import { RightSidebarAd, BottomAdBar } from "@/components/ads/platform-ad";

interface ProductClientPageProps {
    product: Product & {
        store: {
            _id: string;
            name: string;
            slug: string;
            currency: string;
            whatsappNumber?: string;
        };
    };
    storeSlug: string;
    storePlan: PlanType;
    showAds?: boolean;
}

export default function ProductClientPage({ product, storeSlug, storePlan, showAds = false }: ProductClientPageProps) {
    const router = useRouter();
    const { user, isLoaded: isAuthLoaded } = useUser();

    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);



    // Messaging State
    const [messageOpen, setMessageOpen] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [messageContent, setMessageContent] = useState("");

    // Plan-based features
    const isWhatsAppStore = usesWhatsAppOrdering(storePlan);
    const hasMessagingFeature = hasMessaging(storePlan);
    const hasOrderFeature = hasOrderManagement(storePlan);

    // Initialize variant
    useEffect(() => {
        if (product.variants && product.variants.length > 0) {
            setSelectedVariant(product.variants[0]);
        }
    }, [product]);

    const currentPrice = selectedVariant ? selectedVariant.price : product.price;
    const currentStock = selectedVariant ? selectedVariant.stock : product.stock;
    const isOutOfStock = currentStock <= 0;

    const redirectToLogin = () => {
        toast.error("Please log in to perform this action");
        router.push("/sign-in");
    };

    // WhatsApp ordering for Free/Starter plans
    const handleWhatsAppOrder = () => {
        const productUrl = `${window.location.origin}/store/${storeSlug}/product/${product._id}`;
        const message = formatWhatsAppMessage(product.name, productUrl);

        if (!product.store.whatsappNumber) {
            toast.error("Seller has not set up WhatsApp number");
            return;
        }

        const whatsappUrl = generateWhatsAppUrl(product.store.whatsappNumber, message);
        window.open(whatsappUrl, "_blank");
    };

    // Add to cart for Business/Enterprise plans
    const handleAddToCart = async () => {
        if (!user) {
            redirectToLogin();
            return;
        }

        // Block sellers from adding to cart
        const userRole = user.publicMetadata?.role as string;
        if (userRole === "seller") {
            toast.error("Seller accounts cannot place orders. Please use a customer account to shop.");
            return;
        }

        try {
            const response = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: product._id,
                    storeId: product.storeId || product.store._id,
                    storeName: product.store.name,
                    name: product.name,
                    price: currentPrice,
                    image: product.images[0],
                    quantity,
                    variantId: selectedVariant ? (selectedVariant as any)._id : undefined,
                    variantName: selectedVariant ? selectedVariant.name : undefined,
                })
            });

            const data = await response.json();
            if (data.success) {
                toast.success(`Added ${quantity} x ${product.name} to cart!`);
            } else {
                toast.error(data.error || "Failed to add to cart");
            }
        } catch (error) {
            console.error("Error adding to cart:", error);
            toast.error("Failed to add to cart");
        }
    };

    // Buy now for Business/Enterprise plans
    const handleBuyNow = async () => {
        if (!user) {
            redirectToLogin();
            return;
        }

        // Block sellers from buying
        const userRole = user.publicMetadata?.role as string;
        if (userRole === "seller") {
            toast.error("Seller accounts cannot place orders. Please use a customer account to shop.");
            return;
        }

        try {
            // Add to cart first
            const response = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: product._id,
                    storeId: product.storeId || product.store._id,
                    storeName: product.store.name,
                    name: product.name,
                    price: currentPrice,
                    image: product.images[0],
                    quantity,
                    variantId: selectedVariant ? (selectedVariant as any)._id : undefined,
                    variantName: selectedVariant ? selectedVariant.name : undefined,
                })
            });

            const data = await response.json();
            if (data.success) {
                // Redirect to checkout
                router.push(`/store/${storeSlug}/checkout`);
            } else {
                toast.error(data.error || "Failed to process buy now request");
            }
        } catch (error) {
            console.error("Error in buy now:", error);
            toast.error("Something went wrong");
        }
    };

    // Message seller for Business/Enterprise plans
    const handleMessageSeller = () => {
        if (!user) {
            redirectToLogin();
            return;
        }
        setMessageOpen(true);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        if (!messageContent.trim()) {
            toast.error("Please enter a message");
            return;
        }

        setIsSending(true);

        // Append product link to message
        const productUrl = `${window.location.origin}/store/${storeSlug}/product/${product._id}`;
        const messageWithLink = `${messageContent}\n\nProduct: ${product.name}\n${productUrl}`;

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    storeId: product.storeId || product.store._id,
                    productId: product._id,
                    productName: product.name,
                    customerName: user.fullName || "Customer",
                    customerEmail: user.primaryEmailAddress?.emailAddress,
                    userId: user.id,
                    content: messageWithLink,
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Message sent successfully!");
                setMessageOpen(false);
                setMessageContent("");
            } else {
                toast.error(data.error || "Failed to send message");
            }
        } catch (error) {
            console.error("Error sending message:", error);
            toast.error("An error occurred. Please try again.");
        } finally {
            setIsSending(false);
        }
    };

    const discount = product.compareAtPrice
        ? Math.round(((product.compareAtPrice - currentPrice) / product.compareAtPrice) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/store/${storeSlug}`)}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to {product.store.name}
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Product Images */}
                    <div className="space-y-4">
                        {/* Main Image */}
                        <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                            {product.images?.[selectedImage] ? (
                                <Image
                                    src={product.images[selectedImage]}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-24 h-24 text-muted-foreground" />
                                </div>
                            )}
                            {discount > 0 && (
                                <Badge variant="destructive" className="absolute top-4 left-4 text-lg px-3 py-1">
                                    {discount}% OFF
                                </Badge>
                            )}
                        </div>

                        {/* Thumbnail Images */}
                        {product.images && product.images.length > 1 && (
                            <div className="grid grid-cols-4 gap-4">
                                {product.images.map((image, index) => (
                                    <div
                                        key={index}
                                        className={`relative aspect-square rounded-md overflow-hidden cursor-pointer border-2 transition-all ${selectedImage === index
                                            ? "border-primary"
                                            : "border-transparent hover:border-muted-foreground"
                                            }`}
                                        onClick={() => setSelectedImage(index)}
                                    >
                                        <Image src={image} alt={`${product.name} ${index + 1}`} fill className="object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold">{product.name}</h1>
                            {selectedVariant?.sku || product.sku ? (
                                <p className="text-sm text-muted-foreground mt-2">SKU: {selectedVariant?.sku || product.sku}</p>
                            ) : null}
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-3">
                            <span className="text-4xl font-bold">{product.store.currency || "LKR"} {currentPrice.toFixed(2)}</span>
                            {product.compareAtPrice && product.compareAtPrice > currentPrice && (
                                <span className="text-xl text-muted-foreground line-through">
                                    {product.store.currency || "LKR"} {product.compareAtPrice.toFixed(2)}
                                </span>
                            )}
                        </div>

                        {/* Variants Selector */}
                        {product.variants && product.variants.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-3">Options</h3>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((variant, index) => (
                                        <Button
                                            key={index}
                                            variant={selectedVariant === variant ? "default" : "outline"}
                                            onClick={() => setSelectedVariant(variant)}
                                            className={selectedVariant === variant ? "border-primary" : ""}
                                        >
                                            {variant.name}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Stock Status */}
                        <div>
                            {!isOutOfStock ? (
                                <Badge variant="default" className="gap-2">
                                    <Check className="w-4 h-4" />
                                    In Stock ({currentStock} available)
                                </Badge>
                            ) : (
                                <Badge variant="destructive">Out of Stock</Badge>
                            )}
                        </div>

                        <Separator />

                        {/* Description */}
                        <div>
                            <h2 className="text-xl font-semibold mb-3">Description</h2>
                            <p className="text-muted-foreground whitespace-pre-wrap">{product.description}</p>

                            {/* Note: Ads shown in sidebar for free plans */}
                        </div>

                        <Separator />

                        {/* Quantity Selector - Only for Business/Enterprise stores */}
                        {!isOutOfStock && hasOrderFeature && (
                            <div>
                                <h3 className="font-semibold mb-3">Quantity</h3>
                                <div className="flex items-center gap-3">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={quantity <= 1}
                                    >
                                        <Minus className="w-4 h-4" />
                                    </Button>
                                    <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                                        disabled={quantity >= currentStock}
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Total Price - Only for Business/Enterprise stores */}
                        {!isOutOfStock && hasOrderFeature && (
                            <Card className="bg-muted">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-medium">Total:</span>
                                        <span className="text-2xl font-bold">
                                            {product.store.currency || "LKR"} {(currentPrice * quantity).toFixed(2)}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Action Buttons - Based on Store Plan */}
                        <div className="flex flex-col gap-3">
                            {!isOutOfStock ? (
                                <>
                                    {/* WhatsApp Ordering for Free/Starter Plans */}
                                    {isWhatsAppStore && (
                                        <Button
                                            size="lg"
                                            onClick={handleWhatsAppOrder}
                                            className="w-full bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-xl transition-all"
                                        >
                                            <Phone className="w-4 h-4 mr-2" />
                                            Order via WhatsApp
                                        </Button>
                                    )}

                                    {/* Full ordering for Business/Enterprise Plans */}
                                    {hasOrderFeature && (
                                        <>
                                            <div className="grid grid-cols-2 gap-3">
                                                <Button
                                                    size="lg"
                                                    variant="outline"
                                                    onClick={handleMessageSeller}
                                                    className="w-full"
                                                >
                                                    <MessageCircle className="w-4 h-4 mr-2" />
                                                    Message Seller
                                                </Button>
                                                <Button
                                                    size="lg"
                                                    variant="outline"
                                                    onClick={handleAddToCart}
                                                    className="w-full"
                                                >
                                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                                    Add to Cart
                                                </Button>
                                            </div>
                                            <Button
                                                size="lg"
                                                onClick={handleBuyNow}
                                                className="w-full shadow-lg hover:shadow-xl transition-all"
                                            >
                                                Buy Now
                                            </Button>
                                        </>
                                    )}
                                </>
                            ) : (
                                <Card className="bg-muted">
                                    <CardContent className="p-4 text-center">
                                        <p className="text-muted-foreground">
                                            This product is currently out of stock.
                                        </p>
                                        {isWhatsAppStore ? (
                                            <Button
                                                variant="outline"
                                                className="mt-3 w-full"
                                                onClick={handleWhatsAppOrder}
                                            >
                                                <Phone className="w-4 h-4 mr-2" />
                                                Ask About Availability via WhatsApp
                                            </Button>
                                        ) : hasMessagingFeature && (
                                            <Button
                                                variant="outline"
                                                className="mt-3 w-full"
                                                onClick={handleMessageSeller}
                                            >
                                                <MessageCircle className="w-4 h-4 mr-2" />
                                                Ask About Availability
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Store Info */}
                        <Card>
                            <CardContent className="p-4">
                                <h3 className="font-semibold mb-2">Sold by</h3>
                                <p className="text-lg font-medium">{product.store.name}</p>
                                <Button
                                    variant="link"
                                    className="px-0 mt-2"
                                    onClick={() => router.push(`/store/${storeSlug}`)}
                                >
                                    View all products from this store →
                                </Button>
                            </CardContent>
                        </Card>

                    </div>
                </div>
            </div>

            {/* Platform Ads for Free Plan Stores */}
            {showAds && (
                <>
                    <RightSidebarAd />
                    <BottomAdBar />
                </>
            )}
        </div>
    );
}
