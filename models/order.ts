import mongoose, { Schema, Document, Model } from "mongoose";

export enum OrderStatus {
    PENDING_APPROVAL = "pending_approval", // Waiting for seller approval (Business/Enterprise)
    PENDING = "pending",
    CONFIRMED = "confirmed",
    PROCESSING = "processing",
    SHIPPED = "shipped",
    DELIVERED = "delivered",
    CANCELLED = "cancelled",
    DECLINED = "declined", // Seller declined the order
    RETURNED = "returned",
}

export enum PaymentStatus {
    PENDING = "pending",
    PAID = "paid",
    FAILED = "failed",
    REFUNDED = "refunded",
}

export interface IOrder extends Document {
    _id: mongoose.Types.ObjectId;
    orderNumber: string;
    storeId: mongoose.Types.ObjectId;
    userId?: string; // Clerk User ID
    customerId?: mongoose.Types.ObjectId; // Link to saved customer
    customerInfo: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
            country: string;
        };
    };
    items: {
        productId: mongoose.Types.ObjectId;
        variantId?: string;
        name: string;
        price: number;
        quantity: number;
        image?: string;
        sku?: string;
    }[];
    pricing: {
        subtotal: number;
        discount: number;
        shipping: number;
        tax: number;
        total: number;
        platformFee?: number;
        netAmount?: number;
    };
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    paymentMethod: string;
    deliveryPartner?: string;
    notes?: string; // Order notes
    tags?: string[];
    timeline: {
        status: string;
        date: Date;
        note?: string;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
    {
        orderNumber: { type: String, unique: true },
        storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
        userId: { type: String, index: true },
        customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true }, // Optional link
        customerInfo: {
            firstName: { type: String, required: true },
            lastName: { type: String, required: true },
            email: { type: String, required: true },
            phone: { type: String, required: true },
            address: {
                street: { type: String, required: true },
                city: { type: String, required: true },
                state: { type: String, required: true },
                zipCode: { type: String, required: true },
                country: { type: String, required: true },
            },
        },
        items: [
            {
                productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
                variantId: String,
                name: String,
                price: Number,
                quantity: Number,
                image: String,
                sku: String,
            },
        ],
        pricing: {
            subtotal: { type: Number, required: true },
            discount: { type: Number, default: 0 },
            shipping: { type: Number, default: 0 },
            tax: { type: Number, default: 0 },
            total: { type: Number, required: true },
            platformFee: { type: Number },
            netAmount: { type: Number },
        },
        status: {
            type: String,
            enum: Object.values(OrderStatus),
            default: OrderStatus.PENDING,
            index: true,
        },
        paymentStatus: {
            type: String,
            enum: Object.values(PaymentStatus),
            default: PaymentStatus.PENDING,
            index: true,
        },
        paymentMethod: { type: String, default: "cod" },
        deliveryPartner: { type: String },
        notes: { type: String },
        tags: [{ type: String }],
        timeline: [
            {
                status: String,
                date: { type: Date, default: Date.now },
                note: String,
            },
        ],
    },
    { timestamps: true }
);

// Generate unique order number
OrderSchema.pre("save", async function (next) {
    if (!this.orderNumber) {
        const date = new Date();
        const year = date.getFullYear().toString().substr(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const random = Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, "0");
        this.orderNumber = `ORD-${year}${month}-${random}`;
    }
    next();
});

const Order: Model<IOrder> =
    mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
