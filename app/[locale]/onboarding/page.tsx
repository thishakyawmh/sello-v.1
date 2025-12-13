"use client";

import { useState, useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Store, ShoppingCart, Loader2, ArrowRight, Sparkles, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
    const router = useRouter();
    const { user, isLoaded } = useUser();
    const [isLoading, setIsLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState<'seller' | 'customer' | null>(null);

    // Redirect if user already has a role
    useEffect(() => {
        if (isLoaded && user) {
            const role = user.publicMetadata?.role;
            if (role === 'admin') {
                router.push('/admin');
            } else if (role === 'seller') {
                router.push('/app');
            } else if (role === 'customer') {
                router.push('/app/account');
            }
        }
    }, [isLoaded, user, router]);

    const handleRoleSelect = async (role: 'seller' | 'customer') => {
        setSelectedRole(role);
        setIsLoading(true);

        try {
            const response = await fetch("/api/onboarding", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ role }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Profile updated successfully!");
                // Force reload to update user metadata in client
                await user?.reload();

                if (role === 'seller') {
                    router.push("/app"); // Seller dashboard
                } else {
                    router.push("/app/account"); // Customer dashboard
                }
            } else {
                toast.error(data.error || "Failed to update profile");
                setIsLoading(false);
            }
        } catch (error) {
            console.error("Error updating role:", error);
            toast.error("An error occurred. Please try again.");
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="max-w-3xl w-full space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                        Welcome to Sello!
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        How do you plan to use our platform? This will tailor your experience.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Seller Option */}
                    <Card
                        className={cn(
                            "cursor-pointer transition-all hover:border-primary hover:shadow-md",
                            selectedRole === 'seller' && "border-primary ring-2 ring-primary ring-offset-2"
                        )}
                        onClick={() => !isLoading && handleRoleSelect('seller')}
                    >
                        <CardContent className="flex flex-col items-center justify-center p-8 space-y-4 text-center h-full relative">
                            <Badge variant="secondary" className="absolute top-4 right-4 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                <Sparkles className="w-3 h-3 mr-1" />
                                Free Plan
                            </Badge>
                            <div className="p-4 bg-primary/10 rounded-full">
                                <Store className="w-12 h-12 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">I want to Sell</h3>
                                <p className="text-muted-foreground mt-2">
                                    Create your own store, list products, and manage orders.
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Start with a free seller account
                                </p>
                            </div>
                            {isLoading && selectedRole === 'seller' ? (
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            ) : (
                                <ArrowRight className="w-6 h-6 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                        </CardContent>
                    </Card>

                    {/* Customer Option */}
                    <Card
                        className={cn(
                            "cursor-pointer transition-all hover:border-primary hover:shadow-md",
                            selectedRole === 'customer' && "border-primary ring-2 ring-primary ring-offset-2"
                        )}
                        onClick={() => !isLoading && handleRoleSelect('customer')}
                    >
                        <CardContent className="flex flex-col items-center justify-center p-8 space-y-4 text-center h-full relative">
                            <Badge variant="secondary" className="absolute top-4 right-4 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                <User className="w-3 h-3 mr-1" />
                                Customer Account
                            </Badge>
                            <div className="p-4 bg-secondary rounded-full">
                                <ShoppingCart className="w-12 h-12 text-foreground" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">I want to Buy</h3>
                                <p className="text-muted-foreground mt-2">
                                    Browse stores, purchase products, and track orders.
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Create a customer account to shop
                                </p>
                            </div>
                            {isLoading && selectedRole === 'customer' ? (
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            ) : (
                                <ArrowRight className="w-6 h-6 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
