export interface DeliveryRate {
    provider: string;
    serviceName: string;
    cost: number;
    currency: string;
    estimatedDays: number;
}

export interface ShipmentDetails {
    orderId: string;
    recipientName: string;
    recipientPhone: string;
    recipientAddress: string;
    recipientCity: string;
    weight: number; // in kg
    codAmount?: number;
}

export interface TrackingUpdate {
    status: "pending" | "picked_up" | "in_transit" | "out_for_delivery" | "delivered" | "returned" | "cancelled";
    location?: string;
    timestamp: Date;
    description: string;
}

export interface DeliveryProvider {
    name: string;
    calculateRate(weight: number, destinationCity: string): Promise<DeliveryRate[]>;
    createShipment(details: ShipmentDetails): Promise<{ trackingNumber: string; labelUrl?: string }>;
    trackShipment(trackingNumber: string): Promise<TrackingUpdate[]>;
}
