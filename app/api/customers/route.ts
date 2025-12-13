import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Customer from "@/models/customer";

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const user = await currentUser();

        if (!user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        // 1. Get all stores for the user
        const stores = await Store.find({ sellerId: user.id });
        const storeIds = stores.map(store => store._id);

        // 2. Find customers for these stores
        const customers = await Customer.find({
            storeId: { $in: storeIds }
        })
            .sort({ updatedAt: -1 })
            .populate('storeId', 'name');

        // 3. Transform data for UI
        const formattedCustomers = customers.map((c: any) => ({
            _id: c._id,
            firstName: c.firstName,
            lastName: c.lastName,
            email: c.email,
            totalOrders: c.totalOrders,
            totalSpent: c.totalSpent,
            storeName: c.storeId?.name || "Unknown Store",
            storeId: c.storeId?._id || c.storeId, // Handle if population fails or returns ID
            joinedAt: c.createdAt
        }));

        return NextResponse.json({
            success: true,
            data: formattedCustomers
        });

    } catch (error) {
        console.error("Error fetching customers:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
