"use client";

import { Shield, Users, Store, Package, ShoppingCart, BarChart3, Settings, LogOut, CreditCard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser, useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const adminNavItems = [
    {
        title: "Overview",
        href: "/en/admin",
        icon: BarChart3,
    },
    {
        title: "Users",
        href: "/en/admin/users",
        icon: Users,
    },
    {
        title: "Requests",
        href: "/en/admin/plan-requests",
        icon: CreditCard,
    },
    {
        title: "Stores",
        href: "/en/admin/stores",
        icon: Store,
    },
    {
        title: "Products",
        href: "/en/admin/products",
        icon: Package,
    },
    {
        title: "Orders",
        href: "/en/admin/orders",
        icon: ShoppingCart,
    },
    {
        title: "Analytics",
        href: "/en/admin/analytics",
        icon: BarChart3,
    },
    {
        title: "Settings",
        href: "/en/admin/settings",
        icon: Settings,
    },
];

export default function AdminLayoutClient({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const { user } = useUser();
    const { signOut } = useClerk();

    return (
        <div className="min-h-screen bg-background">
            {/* Admin Sidebar */}
            <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
                <div className="flex h-full flex-col">
                    {/* Logo - Sello. Admin Panel */}
                    <div className="flex h-16 items-center border-b px-6">
                        <Link href="/en/admin" className="flex items-center gap-2 cursor-pointer">
                            <span className="text-xl font-bold text-primary font-outfit">Sello.</span>
                            <span className="text-sm font-medium text-muted-foreground">Admin Panel</span>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto p-4">
                        <div className="space-y-1">
                            {adminNavItems.map((item) => {
                                const isActive = pathname === item.href ||
                                    (item.href !== "/en/admin" && pathname?.startsWith(item.href));

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "hover:bg-accent hover:text-accent-foreground"
                                        )}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        {item.title}
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>

                    {/* Back to main site link */}
                    <div className="border-t p-4">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                            ← Back to Sello
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="pl-64">
                {/* Top Bar with Admin User */}
                <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-6">
                    <div className="flex flex-1 items-center justify-between">
                        <h1 className="text-xl font-semibold">Dashboard</h1>

                        {/* Admin User Info & Logout */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="text-sm font-medium">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Administrator
                                    </p>
                                </div>
                                <UserButton
                                    afterSignOutUrl="/"
                                    appearance={{
                                        elements: {
                                            avatarBox: "w-10 h-10"
                                        }
                                    }}
                                />
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => signOut({ redirectUrl: "/" })}
                                className="text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-6">{children}</main>
            </div>
        </div>
    );
}
