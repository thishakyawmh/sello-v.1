import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPlanChangeRequest extends Document {
    userId: string;
    userEmail: string;
    userName: string;
    currentPlan: string;
    requestedPlan: string;
    type: "upgrade" | "downgrade";
    status: "pending" | "approved" | "rejected";
    planPrice: number;
    paymentDetails: {
        cardLast4: string;
        cardBrand: string;
        paymentMethod: string;
    };
    adminNote?: string;
    approvedBy?: string;
    approvedAt?: Date;
    rejectedBy?: string;
    rejectedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const PlanChangeRequestSchema = new Schema<IPlanChangeRequest>(
    {
        userId: { type: String, required: true, index: true },
        userEmail: { type: String, required: true },
        userName: { type: String, required: true },
        currentPlan: { type: String, required: true },
        requestedPlan: { type: String, required: true },
        type: { type: String, enum: ["upgrade", "downgrade"], required: true },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
            index: true
        },
        planPrice: { type: Number, required: true },
        paymentDetails: {
            cardLast4: { type: String, required: true },
            cardBrand: { type: String, required: true },
            paymentMethod: { type: String, default: "card" },
        },
        adminNote: { type: String },
        approvedBy: { type: String },
        approvedAt: { type: Date },
        rejectedBy: { type: String },
        rejectedAt: { type: Date },
    },
    { timestamps: true }
);

// Index for admin queries
PlanChangeRequestSchema.index({ status: 1, createdAt: -1 });

const PlanChangeRequest: Model<IPlanChangeRequest> =
    mongoose.models.PlanChangeRequest ||
    mongoose.model<IPlanChangeRequest>("PlanChangeRequest", PlanChangeRequestSchema);

export default PlanChangeRequest;
