"use client";

import { cn } from "@/lib/utils";

interface PlatformAdProps {
    position: "right-sidebar" | "bottom";
    className?: string;
}

export function PlatformAd({ position, className }: PlatformAdProps) {
    if (position === "right-sidebar") {
        return (
            <div className={cn(
                "fixed top-0 right-0 z-40",
                "bg-card border-l border-border",
                "w-48 h-screen",
                "flex items-center justify-center",
                className
            )}>
                <p className="text-sm text-muted-foreground text-center px-4">
                    Ad by Google AdSense
                </p>
            </div>
        );
    }

    return (
        <div className={cn(
            "fixed bottom-0 left-0 z-50",
            "bg-card border-t border-border",
            "flex items-center justify-center",
            "h-14",
            "right-0 lg:right-48",
            className
        )}>
            <p className="text-sm text-muted-foreground">
                Ad by Google AdSense
            </p>
        </div>
    );
}

export function RightSidebarAd({ className }: { className?: string }) {
    return <PlatformAd position="right-sidebar" className={className} />;
}

export function BottomAdBar({ className }: { className?: string }) {
    return <PlatformAd position="bottom" className={className} />;
}
