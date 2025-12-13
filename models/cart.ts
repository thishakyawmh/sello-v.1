import mongoose, { Schema, Document } from "mongoose";

export interface ICartItem {
    productId: string;
    variantId?: string;
    variantName?: string;
    storeId: string;
    storeName: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

export interface ICart extends Document {
    userId: string;
    items: ICartItem[];
    createdAt: Date;
    updatedAt: Date;
}

const CartSchema = new Schema<ICart>(
    {
        userId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        items: [
            {
                productId: { type: String, required: true },
                variantId: { type: String },
                variantName: { type: String },
                storeId: { type: String, required: true },
                storeName: { type: String, required: true },
                name: { type: String, required: true },
                price: { type: Number, required: true },
                image: { type: String },
                quantity: { type: Number, required: true, min: 1 }
            }
        ]
    },
    {
        timestamps: true
    }
);

const Cart = mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);
export default Cart;
