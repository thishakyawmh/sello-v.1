import mongoose, { Schema, Document } from "mongoose";

export interface IVariant {
    name: string;
    price: number;
    stock: number;
    sku?: string;
}

export interface IProduct extends Document {
    _id: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number; // Original price for showing discounts

    // Images
    images: string[]; // Array of image URLs

    // Variants
    variants?: IVariant[];

    // Inventory
    sku?: string; // Stock Keeping Unit
    stock: number;
    trackInventory: boolean;

    // Categorization
    category?: string; // Category ID
    tags?: string[];

    // Store reference
    storeId: string;

    // Status
    isActive: boolean;
    isFeatured: boolean;

    // SEO
    metaTitle?: string;
    metaDescription?: string;

    // Stats
    viewCount: number;
    orderCount: number;

    createdAt: Date;
    updatedAt: Date;
}

const VariantSchema = new Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String }
});

const ProductSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },
        description: {
            type: String,
            required: true,
            maxlength: 5000
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        compareAtPrice: {
            type: Number,
            min: 0
        },

        // Images
        images: {
            type: [String],
            default: []
        },

        // Variants
        variants: {
            type: [VariantSchema],
            default: []
        },

        // Inventory
        sku: {
            type: String,
            trim: true,
            sparse: true // Allow multiple null values but unique non-null values
        },
        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },
        trackInventory: {
            type: Boolean,
            default: true
        },

        // Categorization
        category: {
            type: String,
            ref: "Category"
        },
        tags: {
            type: [String],
            default: []
        },

        // Store reference
        storeId: {
            type: String,
            required: true,
            index: true
        },

        // Status
        isActive: {
            type: Boolean,
            default: true
        },
        isFeatured: {
            type: Boolean,
            default: false
        },

        // SEO
        metaTitle: { type: String },
        metaDescription: { type: String },

        // Stats
        viewCount: {
            type: Number,
            default: 0
        },
        orderCount: {
            type: Number,
            default: 0
        },
    },
    {
        timestamps: true
    }
);

// Indexes for better query performance
ProductSchema.index({ storeId: 1, isActive: 1 });
ProductSchema.index({ storeId: 1, category: 1 });
ProductSchema.index({ storeId: 1, isFeatured: 1 });
ProductSchema.index({ name: "text", description: "text" }); // Text search

const Product = mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
export default Product;
