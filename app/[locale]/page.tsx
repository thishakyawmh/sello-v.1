"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { useUser, UserButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
    Sparkles,
    Store,
    Users,
    ShoppingCart,
    FileText,
    TrendingUp,
    Zap,
    Shield,
    Check,
    ArrowRight,
    Truck,
} from "lucide-react";

export default function LandingPage() {
    const { user, isSignedIn, isLoaded } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (isLoaded && isSignedIn && user && !user.publicMetadata.role) {
            router.push("/onboarding");
        }
    }, [isLoaded, isSignedIn, user, router]);

    // Determine dashboard link based on role
    const getDashboardLink = () => {
        const role = user?.publicMetadata?.role;
        if (role === 'admin') return '/admin';
        if (role === 'customer') return '/app/account';
        return '/app';
    };
    const dashboardLink = getDashboardLink();

    const features = [
        {
            icon: Store,
            title: "Multi-Store Management",
            description: "Create and manage multiple online stores from a single dashboard (up to unlimited on Enterprise).",
        },
        {
            icon: Sparkles,
            title: "AI-Powered Content",
            description: "Generate engaging product descriptions instantly with our advanced AI tools.",
        },
        {
            icon: ShoppingCart,
            title: "Smart Order Management",
            description: "Efficiently process orders with built-in workflows (Business & Enterprise).",
        },
        {
            icon: Zap,
            title: "WhatsApp Ordering",
            description: "Receive orders directly via WhatsApp for quick and personal customer interaction (Free & Starter).",
        },
        {
            icon: Truck,
            title: "Delivery Integration",
            description: "Automate deliveries with 3rd party partners like PickMe Flash and Koombiyo (Enterprise).",
        },
        {
            icon: TrendingUp,
            title: "Advanced Analytics",
            description: "Track revenue, orders, and store performance with detailed insights.",
        },
    ];

    const pricing = [
        {
            name: "Free",
            price: "$0",
            period: "/forever",
            description: "Perfect for beginners",
            features: [
                "1 Online Store",
                "Up to 10 Products",
                "3 Images per Product",
                "Order via WhatsApp",
                "Basic Store Customization",
            ],
            limitation: "Ads Displayed",
            cta: "Get Started Free",
            highlighted: false,
        },
        {
            name: "Starter",
            price: "$9",
            period: "/month",
            description: "For growing sellers",
            features: [
                "Up to 5 Stores",
                "Up to 50 Products per Store",
                "5 Images per Product",
                "Order via WhatsApp",
                "AI Description Generator",
                "Priority Support",
                "No Ads",
            ],
            cta: "Start Growing",
            highlighted: false,
        },
        {
            name: "Business",
            price: "$29",
            period: "/month",
            description: "For serious businesses",
            features: [
                "Up to 100 Stores",
                "Up to 1,000 Products per Store",
                "7 Images per Product",
                "Integrated Order Management",
                "Analytics Dashboard",
                "Customer Messaging",
                "No Ads",
            ],
            cta: "Go Business",
            highlighted: true,
        },
        {
            name: "Enterprise",
            price: "$79",
            period: "/month",
            description: "Full automation & scale",
            features: [
                "Unlimited Stores",
                "Unlimited Products",
                "15 Images per Product",
                "3rd Party Delivery Integration",
                "Advanced Analytics & Reports",
                "Priority 24/7 Support",
                "No Ads",
            ],
            cta: "Go Enterprise",
            highlighted: false,
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            {/* Header */}
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-primary font-outfit">
                            Sello.
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        {isLoaded && isSignedIn ? (
                            <div className="flex items-center gap-4">
                                <Link href={dashboardLink}>
                                    <Button>Go to Dashboard</Button>
                                </Link>
                                <UserButton afterSignOutUrl="/" />
                            </div>
                        ) : (
                            <>
                                <Link href="/en/sign-in">
                                    <Button variant="ghost">Sign In</Button>
                                </Link>
                                <Link href="/en/sign-up">
                                    <Button>Get Started</Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="container mx-auto px-4 py-20 text-center relative overflow-hidden">
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <Badge className="mb-6 py-1.5 px-4 text-sm bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 backdrop-blur-sm" variant="secondary">
                    <Sparkles className="w-4 h-4 mr-2 text-primary fill-primary/20" />
                    Intelligent Commerce Engine
                </Badge>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                    Light Up Your <br />
                    <span className="bg-gradient-to-r from-primary via-purple-600 to-blue-600 bg-clip-text text-transparent animate-gradient">
                        Online Store
                    </span>
                </h1>
                <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
                    Unleash your brand's full potential. Transform visitors into loyal customers with a platform
                    that blends stunning aesthetics, intelligent automation, and seamless delivery.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                    {isLoaded && isSignedIn ? (
                        <Link href={dashboardLink}>
                            <Button size="lg" className="text-lg px-8 h-14 rounded-full shadow-lg hover:shadow-primary/25 transition-all">
                                Go to Dashboard
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </Link>
                    ) : (
                        <>
                            <Link href="/en/sign-up">
                                <Button size="lg" className="text-lg px-8 h-14 rounded-full shadow-lg hover:shadow-primary/25 transition-all">
                                    Start Free Trial
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/en/sign-in">
                                <Button size="lg" variant="outline" className="text-lg px-8 h-14 rounded-full border-2">
                                    Sign In
                                </Button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Hero Image */}
                <div className="relative mx-auto max-w-5xl rounded-xl border bg-background/50 shadow-2xl backdrop-blur-sm p-2">
                    <div className="rounded-lg overflow-hidden border bg-background">
                        <img
                            src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop"
                            alt="Sello Dashboard"
                            className="w-full h-auto object-cover"
                        />
                    </div>
                </div>

                <p className="text-sm text-muted-foreground mt-8">
                    No credit card required • Free plan available
                </p>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-4">Everything You Need to Succeed</h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Powerful features designed to help you sell more and work smarter
                    </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <Card key={index} className="border-2 hover:border-primary transition-colors">
                            <CardHeader>
                                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                    <feature.icon className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle>{feature.title}</CardTitle>
                                <CardDescription>{feature.description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Pricing Section */}
            <section className="container mx-auto px-4 py-20 bg-muted/30 rounded-3xl">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Choose the perfect plan for your business
                    </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                    {pricing.map((plan, index) => (
                        <Card
                            key={index}
                            className={`relative flex flex-col ${plan.highlighted
                                ? "border-primary shadow-xl scale-105 z-10"
                                : "border-border"
                                }`}
                        >
                            {plan.highlighted && (
                                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    Most Popular
                                </Badge>
                            )}
                            <CardHeader>
                                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                <CardDescription className="h-10">{plan.description}</CardDescription>
                                <div className="mt-4">
                                    <span className="text-4xl font-bold">{plan.price}</span>
                                    {plan.period && (
                                        <span className="text-muted-foreground">{plan.period}</span>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4 flex-1 flex flex-col">
                                <ul className="space-y-3 flex-1">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                {plan.limitation && (
                                    <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2 text-center">
                                        ⚠️ {plan.limitation}
                                    </div>
                                )}
                                <Link href="/en/sign-up" className="block w-full mt-6">
                                    <Button
                                        className="w-full"
                                        variant={plan.highlighted ? "default" : "outline"}
                                    >
                                        {plan.cta}
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-4 py-20 text-center">
                <div className="max-w-3xl mx-auto bg-gradient-to-r from-primary/10 to-primary/5 rounded-3xl p-12">
                    <h2 className="text-4xl font-bold mb-4">Ready to Light Up Your Store?</h2>
                    <p className="text-xl text-muted-foreground mb-8">
                        Join thousands of sellers who trust Sello to power their online business
                    </p>
                    <Link href="/en/sign-up">
                        <Button size="lg" className="text-lg px-8">
                            Get Started for Free
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t py-12 bg-muted/20">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="flex items-center gap-2 font-bold text-xl text-primary font-outfit">
                                Sello.
                            </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            © 2025 Sello. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
