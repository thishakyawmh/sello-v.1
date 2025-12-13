"use client";

import { Card, CardContent } from "@/components/ui/card";
import { CreditCard } from "lucide-react";

export default function PaymentsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
                <p className="text-muted-foreground mt-1">
                    Manage your payment methods and transaction history
                </p>
            </div>

            <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground space-y-4">
                    <div className="p-4 bg-muted rounded-full">
                        <CreditCard className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                        <h3 className="font-semibold text-lg text-foreground">No Payment Methods</h3>
                        <p>You haven't added any payment methods yet.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
