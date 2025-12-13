import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Cart, { ICartItem } from "@/models/cart";

export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const cart = await Cart.findOne({ userId });

        return NextResponse.json({
            success: true,
            data: cart ? cart.items : []
        });

    } catch (error) {
        console.error("Error fetching cart:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        // Check if user is a seller - sellers cannot add items to cart
        const user = await currentUser();
        const userRole = user?.publicMetadata?.role as string;
        if (userRole === "seller") {
            return NextResponse.json(
                {
                    success: false,
                    error: "Seller accounts cannot place orders. Please use a customer account to shop."
                },
                { status: 403 }
            );
        }

        const body = await req.json();
        const { productId, storeId, storeName, name, price, image, quantity, variantId, variantName } = body;

        await connectDB();

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = await Cart.create({
                userId,
                items: [{ productId, storeId, storeName, name, price, image, quantity, variantId, variantName }]
            });
        } else {
            // Check if item exists (match product ID and variant ID)
            const existingItemIndex = cart.items.findIndex((item: ICartItem) =>
                item.productId === productId && item.variantId === variantId
            );

            if (existingItemIndex > -1) {
                // Update quantity
                cart.items[existingItemIndex].quantity += quantity;
            } else {
                // Add new item
                cart.items.push({ productId, storeId, storeName, name, price, image, quantity, variantId, variantName });
            }
            await cart.save();
        }

        return NextResponse.json({
            success: true,
            data: cart.items
        });

    } catch (error) {
        console.error("Error adding to cart:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
