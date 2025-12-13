import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
    storeId: string;
    productId: string;
    productName: string;
    customerName: string;
    customerEmail: string; // Used for reply contact
    userId?: string; // Clerk User ID
    content: string;
    read: boolean;
    replied: boolean;
    replies: {
        senderId: string;
        senderName: string;
        role: 'seller' | 'customer';
        content: string;
        createdAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
    {
        storeId: {
            type: String,
            required: true,
            index: true
        },
        productId: {
            type: String,
            required: true
        },
        productName: {
            type: String,
            required: true
        },
        customerName: {
            type: String,
            required: true,
            trim: true
        },
        customerEmail: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        userId: {
            type: String,
            index: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 2000
        },
        read: {
            type: Boolean,
            default: false
        },
        replied: {
            type: Boolean,
            default: false
        },
        replies: [{
            senderId: String,
            senderName: String,
            role: { type: String, enum: ['seller', 'customer'] },
            content: String,
            createdAt: { type: Date, default: Date.now }
        }]
    },
    {
        timestamps: true
    }
);

// Indexes
MessageSchema.index({ storeId: 1, createdAt: -1 }); // For listing messages by date
MessageSchema.index({ storeId: 1, read: 1 }); // For finding unread messages

const Message = mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);
export default Message;
