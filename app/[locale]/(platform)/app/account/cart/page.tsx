"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Store } from "lucide-react";
import { toast } from "sonner";
import { ICartItem } from "@/models/cart";

export default function CartPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState<ICartItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await fetch("/api/cart");
            const data = await response.json();
            if (data.success) {
                setCartItems(data.data);
            }
        } catch (error) {
            console.error("Error fetching cart:", error);
            toast.error("Failed to load cart");
        } finally {
            setLoading(false);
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
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Cart</h1>
                <p className="text-muted-foreground mt-1">
                    Manage items in your shopping cart
                </p>
            </div>

            <div className="grid gap-4">
                {cartItems.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <ShoppingCart className="w-12 h-12 mb-4" />
                            <p>Your cart is empty</p>
                            <Button variant="link" onClick={() => router.push("/app/stores")}>
                                Browse Stores
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    cartItems.map((item, index) => (
                        <Card key={index}>
                            <CardContent className="p-6 flex items-center justify-between">
                                <div className="flex flex-col gap-1">
                                    <h3 className="font-semibold text-lg">{item.name}</h3>
                                    <div className="flex items-center text-sm text-muted-foreground gap-2">
                                        <Store className="w-4 h-4" />
                                        <span>{item.storeName}</span>
                                    </div>
                                    <p className="text-sm">Quantity: {item.quantity}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold">
                                        LKR {(item.price * item.quantity).toFixed(2)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        LKR {item.price.toFixed(2)} / each
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
                {cartItems.length > 0 && (
                    <div className="flex justify-end p-4 bg-muted rounded-lg">
                        <div className="text-right">
                            <p className="text-lg font-medium">
                                Total: LKR {cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}
                            </p>
                            <Button className="mt-4" size="lg">
                                Proceed to Checkout
                            </Button>
                            <p className="text-xs text-muted-foreground mt-2">
                                Payment integration pending
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
