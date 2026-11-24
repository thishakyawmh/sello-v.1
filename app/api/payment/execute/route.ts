import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order, { PaymentStatus, OrderStatus } from "@/models/order";
import Store from "@/models/store";
import Cart from "@/models/cart";

export async function POST(req: NextRequest) {
  // This endpoint simulates a payment. It must never be enabled in production.
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_MOCK_PAYMENTS !== "true") {
    return NextResponse.json({ success: false, error: "Mock payments are disabled." }, { status: 404 });
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 4 * 1024) {
      return NextResponse.json({ success: false, error: "Request body is too large" }, { status: 413 });
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON request" }, { status: 400 });
    }

    if (
      !body ||
      typeof body !== "object" ||
      !("orderId" in body) ||
      typeof body.orderId !== "string" ||
      !mongoose.Types.ObjectId.isValid(body.orderId) ||
      !("paymentMethod" in body) ||
      !["visa", "gpay"].includes(String(body.paymentMethod))
    ) {
      return NextResponse.json({ success: false, error: "Invalid mock payment request" }, { status: 400 });
    }

    await connectDB();

    const order = await Order.findOneAndUpdate(
      {
        _id: body.orderId,
        userId,
        paymentStatus: PaymentStatus.PENDING,
      },
      {
        $set: {
          paymentStatus: PaymentStatus.PAID,
          status: OrderStatus.PROCESSING,
          paymentMethod: String(body.paymentMethod),
        },
      },
      { new: true }
    );

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found or no longer payable" }, { status: 404 });
    }

    // findById returns one document or null; keep that shape explicit for TS.
    const store = await Store.findById(order.storeId)
      .select("slug")
      .lean()
      .exec() as { slug?: string } | null;

    if (!store) {
      return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });
    }

    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = cart.items.filter((item: { storeId: mongoose.Types.ObjectId }) =>
        item.storeId.toString() !== order.storeId.toString()
      );
      await cart.save();
    }

    return NextResponse.json({
      success: true,
      redirectUrl: `/store/${store.slug}/order-success/${order._id.toString()}`,
    });
  } catch (error) {
    console.error("Mock payment execution failed:", error);
    return NextResponse.json({ success: false, error: "Mock payment could not be completed" }, { status: 500 });
  }
}
