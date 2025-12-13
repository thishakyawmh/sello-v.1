import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
    _id: string;
    name: string;
    description?: string;
    slug: string;

    // Store reference
    storeId: string;

    // Display
    image?: string;
    icon?: string;
    color?: string;

    // Ordering
    order: number;

    // Status
    isActive: boolean;

    // Stats
    productCount: number;

    createdAt: Date;
    updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        description: {
            type: String,
            maxlength: 500
        },
        slug: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        // Store reference
        storeId: {
            type: String,
            required: true,
            index: true
        },

        // Display
        image: { type: String },
        icon: { type: String },
        color: {
            type: String,
            default: "#000000"
        },

        // Ordering
        order: {
            type: Number,
            default: 0
        },

        // Status
        isActive: {
            type: Boolean,
            default: true
        },

        // Stats
        productCount: {
            type: Number,
            default: 0
        },
    },
    {
        timestamps: true
    }
);

// Compound index to ensure unique slug per store
CategorySchema.index({ storeId: 1, slug: 1 }, { unique: true });
CategorySchema.index({ storeId: 1, isActive: 1 });

const Category = mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);
export default Category;
