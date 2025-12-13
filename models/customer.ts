import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICustomer extends Document {
    storeId: mongoose.Types.ObjectId;
    firstName: string;
    lastName?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    address?: {
        street: string;
        city: string;
        state?: string;
        zipCode?: string;
        country: string;
    };
    tags: string[];
    notes: string;
    totalOrders: number;
    totalSpent: number;
    lastOrderDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
    {
        storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
        firstName: { type: String, required: true },
        lastName: { type: String },
        email: { type: String, trim: true, lowercase: true },
        phone: { type: String, trim: true },
        whatsapp: { type: String, trim: true },
        address: {
            street: String,
            city: String,
            state: String,
            zipCode: String,
            country: String,
        },
        tags: [{ type: String }],
        notes: { type: String },
        totalOrders: { type: Number, default: 0 },
        totalSpent: { type: Number, default: 0 },
        lastOrderDate: { type: Date },
    },
    { timestamps: true }
);

// Compound index to prevent duplicate emails/phones per store
CustomerSchema.index({ storeId: 1, email: 1 }, { unique: true, partialFilterExpression: { email: { $exists: true, $ne: "" } } });
CustomerSchema.index({ storeId: 1, phone: 1 }, { unique: true, partialFilterExpression: { phone: { $exists: true, $ne: "" } } });

// Search index
CustomerSchema.index({ firstName: "text", lastName: "text", email: "text", phone: "text" });

const Customer: Model<ICustomer> =
    mongoose.models.Customer || mongoose.model<ICustomer>("Customer", CustomerSchema);

export default Customer;
