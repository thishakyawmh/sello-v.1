"use client";

import Link from "next/link";
import { User, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useUser, UserButton } from "@clerk/nextjs";

interface StoreNavbarProps {
    store: {
        _id: string;
        name: string;
        logo?: string;
        slug: string;
    };
}

export function StoreNavbar({ store }: StoreNavbarProps) {
    const router = useRouter();
    const { user, isSignedIn, isLoaded } = useUser();

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="max-w-7xl mx-auto flex h-16 items-center px-4 sm:px-6 lg:px-8 justify-between">
                {/* Sello Logo */}
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-primary font-outfit">
                        Sello.
                    </Link>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-4">
                    {isLoaded && isSignedIn && user ? (
                        // Show user account when logged in
                        <div className="flex items-center gap-3">
                            <Button
                                onClick={() => router.push("/app/account")}
                                variant="secondary"
                                className="rounded-full flex items-center gap-2"
                            >
                                <User className="w-4 h-4" />
                                <span className="hidden sm:inline">My Account</span>
                            </Button>
                            <UserButton
                                afterSignOutUrl={`/store/${store.slug}`}
                                appearance={{
                                    elements: {
                                        avatarBox: "w-9 h-9"
                                    }
                                }}
                            />
                        </div>
                    ) : isLoaded ? (
                        // Show sign in button when not logged in
                        <Button
                            onClick={() => router.push("/sign-in")}
                            variant="secondary"
                            className="rounded-full flex items-center gap-2"
                        >
                            <LogIn className="w-4 h-4" />
                            <span className="hidden sm:inline">Sign In</span>
                        </Button>
                    ) : (
                        // Loading state
                        <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
                    )}
                </div>
            </div>
        </nav>
    );
}
