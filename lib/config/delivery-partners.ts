/**
 * DELIVERY PARTNERS CONFIGURATION
 * Third-party delivery services available for Enterprise plan
 */

export interface DeliveryPartner {
    id: string;
    name: string;
    logo?: string;
    baseFee: number; // Base delivery fee in LKR
    estimatedDays: string;
    trackingUrl?: string;
    isActive: boolean;
}

/**
 * Available delivery partners in Sri Lanka
 */
export const DeliveryPartners: DeliveryPartner[] = [
    {
        id: "pickme",
        name: "PickMe Flash",
        baseFee: 450,
        estimatedDays: "Same Day",
        trackingUrl: "https://pickme.lk/track/",
        isActive: true,
    },
    {
        id: "pronto",
        name: "Pronto",
        baseFee: 350,
        estimatedDays: "1-2 Days",
        trackingUrl: "https://pronto.lk/track/",
        isActive: true,
    },
    {
        id: "koombiyo",
        name: "Koombiyo",
        baseFee: 300,
        estimatedDays: "2-3 Days",
        trackingUrl: "https://koombiyo.lk/track/",
        isActive: true,
    },
    {
        id: "promptxp",
        name: "Prompt Express",
        baseFee: 400,
        estimatedDays: "1-2 Days",
        trackingUrl: "https://promptexpress.lk/track/",
        isActive: true,
    },
    {
        id: "domex",
        name: "Domex",
        baseFee: 320,
        estimatedDays: "2-3 Days",
        trackingUrl: "https://domex.lk/track/",
        isActive: true,
    },
    {
        id: "certis",
        name: "Certis",
        baseFee: 380,
        estimatedDays: "1-3 Days",
        isActive: true,
    },
    {
        id: "uber_flash",
        name: "Uber Flash",
        baseFee: 500,
        estimatedDays: "Same Day",
        isActive: true,
    },
];

/**
 * Get active delivery partners
 */
export function getActiveDeliveryPartners(): DeliveryPartner[] {
    return DeliveryPartners.filter(p => p.isActive);
}

/**
 * Get delivery partner by ID
 */
export function getDeliveryPartnerById(id: string): DeliveryPartner | undefined {
    return DeliveryPartners.find(p => p.id === id);
}

/**
 * Calculate delivery fee based on partner and location
 * In production, this would call the partner's API
 */
export function calculateDeliveryFee(
    partnerId: string,
    _fromCity: string,
    _toCity: string
): number {
    const partner = getDeliveryPartnerById(partnerId);
    // For now, return base fee. In production, calculate based on distance
    return partner?.baseFee || 0;
}
