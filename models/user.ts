import mongoose, { Schema, Document } from "mongoose";
import { PlanType } from "@/lib/config/pricing";

export interface IUser extends Document {
  id: string;
  emailAddress: string[];
  firstName?: string;
  lastName?: string;
  picture?: string;
  stripeCustomerId?: string;
  lemonsqueezyCustomerId?: string;
  webxpayCustomerId?: string;

  // Role and permissions
  role: 'admin' | 'seller' | 'customer';
  isAdmin: boolean;

  // Subscription plan
  plan: {
    type: PlanType;
    name: string;
    subscriptionId?: string; // Payment provider subscription ID
    currentPeriodEnd?: Date; // When the current billing period ends
    cancelAtPeriodEnd?: boolean; // Whether subscription will cancel at period end
  };

  createdAt: Date;
  updatedAt: Date;
}

// Define the User schema
const UserSchema = new Schema(
  {
    // Unique identifier for the user (Clerk ID)
    id: { type: String, required: true, unique: true },
    emailAddress: [{ type: String }],
    firstName: { type: String },
    lastName: { type: String },
    picture: { type: String },
    stripeCustomerId: { type: String },
    lemonsqueezyCustomerId: { type: String },
    webxpayCustomerId: { type: String },

    // Role and permissions
    role: {
      type: String,
      enum: ['admin', 'seller', 'customer'],
      default: 'seller'
    },
    isAdmin: { type: Boolean, default: false },

    // Subscription plan - aligned with Sello pricing tiers
    plan: {
      type: {
        type: String,
        enum: ['free', 'starter', 'business', 'enterprise'],
        default: 'free'
      },
      name: { type: String, default: 'Free' },
      subscriptionId: { type: String },
      currentPeriodEnd: { type: Date },
      cancelAtPeriodEnd: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Indexes for better query performance
// Note: id already has unique: true which creates an index
UserSchema.index({ emailAddress: 1 });
UserSchema.index({ 'plan.type': 1 });

const User = mongoose.models.User || mongoose.model("User", UserSchema);
export default User;
