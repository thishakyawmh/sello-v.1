import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/order";
import Store from "@/models/store";
import { isAdmin } from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ orderId: string }>;
}

export async function GET(_req: NextRequest, context: RouteParams) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    await connectDB();
    const order = await Order.findById(orderId)
      .select("_id orderNumber userId storeId createdAt status paymentStatus paymentMethod customerInfo items pricing")
      .lean();

    if (!order) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    const admin = await isAdmin();
    if (!admin && order.userId !== userId) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    const store = await Store.findById(order.storeId)
      .select("name email phone address logo currency")
      .lean();

    if (!store) {
      return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { ...order, store },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Invoice lookup failed:", error);
    return NextResponse.json({ success: false, error: "Unable to retrieve invoice" }, { status: 500 });
  }
}
