"use client";

import { UserProfile } from "@clerk/nextjs";

export default function SettingsPage() {
    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your account settings and preferences</p>
            </div>

            {/* Clerk UserProfile Component */}
            <div className="flex justify-center">
                <UserProfile
                    appearance={{
                        elements: {
                            rootBox: "w-full",
                            card: "shadow-none border rounded-lg w-full max-w-none",
                            navbar: "border-r",
                            pageScrollBox: "p-4",
                        }
                    }}
                />
            </div>
        </div>
    );
}
