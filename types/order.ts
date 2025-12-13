export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
    productId: string;
    productName: string;
    productImage?: string;
    price: number;
    quantity: number;
    subtotal: number;
}

export interface CustomerInfo {
    name: string;
    email: string;
    phone: string;
    address: {
        street: string;
        city: string;
        state?: string;
        postalCode?: string;
        country: string;
    };
}

export interface Order {
    _id: string;
    orderNumber: string;

    // Store reference
    storeId: string;

    // Customer information
    customer: CustomerInfo;

    // Order items
    items: OrderItem[];

    // Pricing
    subtotal: number;
    shippingCost: number;
    tax: number;
    discount: number;
    total: number;
    currency: string;

    // Status
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;

    // Payment details
    paymentMethod?: string;
    paymentTransactionId?: string;
    paymentMetadata?: Record<string, any>;

    // Shipping
    shippingMethod?: string;
    trackingNumber?: string;
    estimatedDelivery?: Date;

    // Notes
    customerNotes?: string;
    sellerNotes?: string;

    // Timestamps for status changes
    confirmedAt?: Date;
    shippedAt?: Date;
    deliveredAt?: Date;
    cancelledAt?: Date;

    createdAt: Date;
    updatedAt: Date;
}

export interface CreateOrderInput {
    storeId: string;
    customer: CustomerInfo;
    items: OrderItem[];
    subtotal: number;
    shippingCost?: number;
    tax?: number;
    discount?: number;
    total: number;
    currency?: string;
    paymentMethod?: string;
    customerNotes?: string;
}

export interface UpdateOrderStatusInput {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    trackingNumber?: string;
    sellerNotes?: string;
}

export interface OrderFilters {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    startDate?: Date;
    endDate?: Date;
    customerEmail?: string;
    search?: string;
}

export interface OrderStats {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    averageOrderValue: number;
}
