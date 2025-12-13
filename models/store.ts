import mongoose, { Schema, Document } from "mongoose";

export interface IStore extends Document {
  _id: string;
  name: string;
  description: string;
  slug: string; // Unique URL identifier (e.g., "johns-store")
  logo?: string; // URL to logo image
  banner?: string; // URL to banner image

  // Seller information
  sellerId: string; // Clerk user ID
  sellerEmail: string;

  // Contact details
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;

  // Branding
  primaryColor?: string;
  secondaryColor?: string;

  // Settings
  isActive: boolean;
  currency: string; // e.g., "LKR", "USD"

  // Social links
  facebook?: string;
  instagram?: string;
  twitter?: string;

  // SEO
  metaTitle?: string;
  metaDescription?: string;

  createdAt: Date;
  updatedAt: Date;
}

const StoreSchema = new Schema<IStore>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9-]+$/ // Only lowercase letters, numbers, and hyphens
    },
    logo: {
      type: String
    },
    banner: {
      type: String
    },

    // Seller information
    sellerId: {
      type: String,
      required: true,
      index: true
    },
    sellerEmail: {
      type: String,
      required: true
    },

    // Contact details
    contactEmail: {
      type: String
    },
    contactPhone: {
      type: String
    },
    whatsappNumber: {
      type: String
    },

    // Branding
    primaryColor: {
      type: String,
      default: "#000000"
    },
    secondaryColor: {
      type: String,
      default: "#ffffff"
    },

    // Settings
    isActive: {
      type: Boolean,
      default: true
    },
    currency: {
      type: String,
      default: "LKR",
      enum: ["LKR", "USD", "EUR", "GBP"]
    },

    // Social links
    facebook: { type: String },
    instagram: { type: String },
    twitter: { type: String },

    // SEO
    metaTitle: { type: String },
    metaDescription: { type: String },
  },
  {
    timestamps: true
  }
);

// Indexes for better query performance
// Note: sellerId already has index: true in the schema definition
// StoreSchema.index({ slug: 1 }); // Already indexed by unique: true
StoreSchema.index({ isActive: 1 });

const Store = mongoose.models.Store || mongoose.model<IStore>("Store", StoreSchema);
export default Store;
