import { DeliveryProvider, DeliveryRate, ShipmentDetails, TrackingUpdate } from "./types";

export class MockDeliveryProvider implements DeliveryProvider {
    name = "MockCourier";

    async calculateRate(weight: number, destinationCity: string): Promise<DeliveryRate[]> {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500));

        const baseRate = 350;
        const weightCharge = Math.ceil(weight) * 50;

        return [
            {
                provider: "PickMe Flash",
                serviceName: "Same Day",
                cost: baseRate + weightCharge + 200,
                currency: "LKR",
                estimatedDays: 1,
            },
            {
                provider: "Domex",
                serviceName: "Standard",
                cost: baseRate + weightCharge,
                currency: "LKR",
                estimatedDays: 2,
            },
            {
                provider: "Koombiyo",
                serviceName: "Standard",
                cost: baseRate + weightCharge - 50,
                currency: "LKR",
                estimatedDays: 3,
            }
        ];
    }

    async createShipment(details: ShipmentDetails): Promise<{ trackingNumber: string; labelUrl?: string }> {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const trackingNumber = `TRK-${Math.floor(Math.random() * 1000000)}`;

        return {
            trackingNumber,
            labelUrl: `https://example.com/labels/${trackingNumber}.pdf`,
        };
    }

    async trackShipment(trackingNumber: string): Promise<TrackingUpdate[]> {
        await new Promise((resolve) => setTimeout(resolve, 500));

        return [
            {
                status: "picked_up",
                timestamp: new Date(Date.now() - 86400000),
                description: "Package picked up from seller",
                location: "Colombo",
            },
            {
                status: "in_transit",
                timestamp: new Date(),
                description: "Package is in transit to destination hub",
                location: "Kandy",
            }
        ];
    }
}

export const deliveryService = new MockDeliveryProvider();
