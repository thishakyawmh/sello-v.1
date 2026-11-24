import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";
import { isAdmin } from "@/lib/admin-utils";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId } = await params;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    await connectDB();
    const order = await Order.findById(orderId)
      .select("_id orderNumber userId storeId createdAt status paymentStatus paymentMethod pricing.total customerInfo.address")
      .lean();

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const admin = await isAdmin();
    if (!admin && order.userId !== userId) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    // findById returns one document or null; keep that shape explicit for TS.
    const store = await Store.findById(order.storeId)
      .select("name")
      .lean()
      .exec() as { name?: string } | null;

    return NextResponse.json({
      success: true,
      data: {
        _id: order._id,
        orderNumber: order.orderNumber,
        storeId: order.storeId,
        createdAt: order.createdAt,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        pricing: { total: order.pricing?.total ?? 0 },
        customerInfo: { address: order.customerInfo?.address },
        store: store ? { name: store.name } : null,
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Order summary lookup failed:", error);
    return NextResponse.json({ success: false, error: "Unable to retrieve order" }, { status: 500 });
  }
}
