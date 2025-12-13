/**
 * Plan Utilities
 * Helper functions for checking plan limits and features
 */

import {
    PlanType,
    SelloPlans,
    getPlanById,
    getPlanLimits,
    getPlanFeatures,
    UNLIMITED,
} from "@/lib/config/pricing";

/**
 * Check result interface
 */
export interface PlanCheckResult {
    allowed: boolean;
    currentCount: number;
    maxAllowed: number;
    isUnlimited: boolean;
    upgradeRequired: boolean;
    suggestedPlan?: PlanType;
}

/**
 * Get the next upgrade plan
 */
export function getNextUpgradePlan(currentPlan: PlanType): PlanType | null {
    const planOrder: PlanType[] = ["free", "starter", "business", "enterprise"];
    const currentIndex = planOrder.indexOf(currentPlan);

    if (currentIndex < planOrder.length - 1) {
        return planOrder[currentIndex + 1];
    }
    return null;
}

/**
 * Check if user can create more stores
 */
export function canCreateStore(
    planType: PlanType,
    currentStoreCount: number
): PlanCheckResult {
    const limits = getPlanLimits(planType);
    const isUnlimited = limits.maxStores >= UNLIMITED;
    const allowed = currentStoreCount < limits.maxStores;

    return {
        allowed,
        currentCount: currentStoreCount,
        maxAllowed: limits.maxStores,
        isUnlimited,
        upgradeRequired: !allowed,
        suggestedPlan: !allowed ? getNextUpgradePlan(planType) ?? undefined : undefined,
    };
}

/**
 * Check if user can add more products to a store
 */
export function canAddProduct(
    planType: PlanType,
    currentProductCount: number
): PlanCheckResult {
    const limits = getPlanLimits(planType);
    const isUnlimited = limits.maxProductsPerStore >= UNLIMITED;
    const allowed = currentProductCount < limits.maxProductsPerStore;

    return {
        allowed,
        currentCount: currentProductCount,
        maxAllowed: limits.maxProductsPerStore,
        isUnlimited,
        upgradeRequired: !allowed,
        suggestedPlan: !allowed ? getNextUpgradePlan(planType) ?? undefined : undefined,
    };
}

/**
 * Check if user can add more images to a product
 */
export function canAddImage(
    planType: PlanType,
    currentImageCount: number
): PlanCheckResult {
    const limits = getPlanLimits(planType);
    const allowed = currentImageCount < limits.maxImagesPerProduct;

    return {
        allowed,
        currentCount: currentImageCount,
        maxAllowed: limits.maxImagesPerProduct,
        isUnlimited: false, // Images are never unlimited
        upgradeRequired: !allowed,
        suggestedPlan: !allowed ? getNextUpgradePlan(planType) ?? undefined : undefined,
    };
}

/**
 * Get remaining stores user can create
 */
export function getRemainingStores(
    planType: PlanType,
    currentStoreCount: number
): number {
    const limits = getPlanLimits(planType);
    if (limits.maxStores >= UNLIMITED) return UNLIMITED;
    return Math.max(0, limits.maxStores - currentStoreCount);
}

/**
 * Get remaining products user can add to a store
 */
export function getRemainingProducts(
    planType: PlanType,
    currentProductCount: number
): number {
    const limits = getPlanLimits(planType);
    if (limits.maxProductsPerStore >= UNLIMITED) return UNLIMITED;
    return Math.max(0, limits.maxProductsPerStore - currentProductCount);
}

/**
 * Get remaining images user can add to a product
 */
export function getRemainingImages(
    planType: PlanType,
    currentImageCount: number
): number {
    const limits = getPlanLimits(planType);
    return Math.max(0, limits.maxImagesPerProduct - currentImageCount);
}

/**
 * Get plan display information
 */
export function getPlanDisplayInfo(planType: PlanType) {
    const plan = getPlanById(planType);
    if (!plan) {
        return {
            name: "Free",
            price: "$0",
            badgeColor: "bg-gray-100 text-gray-800",
        };
    }

    const badgeColors: Record<PlanType, string> = {
        free: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
        starter: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
        business: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
        enterprise: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    };

    return {
        name: plan.name,
        price: plan.billingCycle === "free" ? "Free" : `$${plan.price}/mo`,
        badgeColor: badgeColors[planType],
    };
}

/**
 * Sidebar navigation items based on plan
 */
export interface SidebarNavItem {
    title: string;
    url: string;
    icon: string; // Icon name as string
    requiredPlans?: PlanType[]; // If undefined, available to all plans
}

/**
 * Get sidebar navigation items for seller dashboard
 */
export function getSellerSidebarItems(planType: PlanType): string[] {
    const features = getPlanFeatures(planType);

    // Base items for all plans
    const items = ["dashboard", "stores", "billing", "profile"];

    // Add items for Business/Enterprise plans
    if (features.orderManagement) {
        // Insert 'orders' after 'stores'
        const storesIndex = items.indexOf("stores");
        items.splice(storesIndex + 1, 0, "orders");
    }

    if (features.analytics) {
        // Insert 'analytics' after 'orders' or 'stores'
        const insertAfter = items.includes("orders") ? "orders" : "stores";
        const insertIndex = items.indexOf(insertAfter);
        items.splice(insertIndex + 1, 0, "analytics");
    }

    return items;
}

/**
 * Get store detail tabs based on plan
 */
export function getStoreDetailTabs(planType: PlanType): string[] {
    const features = getPlanFeatures(planType);

    // Base tab for all plans
    const tabs = ["products"];

    // Add tabs for Business/Enterprise plans
    if (features.orderManagement) {
        tabs.push("orders");
    }

    if (features.messaging) {
        tabs.push("messages");
    }

    if (features.analytics) {
        tabs.push("analytics");
    }

    return tabs;
}

/**
 * Format WhatsApp message for Free/Starter plans
 */
export function formatWhatsAppMessage(
    productName: string,
    productUrl: string
): string {
    return `Hi! I'm interested in ${productName}. Can I get more info? ${productUrl}`;
}

/**
 * Generate WhatsApp URL
 */
export function generateWhatsAppUrl(
    phoneNumber: string,
    message: string
): string {
    // Remove any non-digit characters from phone number
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

/**
 * Check if a specific feature is available for the plan
 */
export function isFeatureAvailable(
    planType: PlanType,
    feature: keyof ReturnType<typeof getPlanFeatures>
): boolean {
    const features = getPlanFeatures(planType);
    return features[feature];
}

/**
 * Get upgrade benefits - what user will get by upgrading
 */
export function getUpgradeBenefits(
    currentPlan: PlanType,
    targetPlan: PlanType
): string[] {
    const currentLimits = getPlanLimits(currentPlan);
    const currentFeatures = getPlanFeatures(currentPlan);
    const targetLimits = getPlanLimits(targetPlan);
    const targetFeatures = getPlanFeatures(targetPlan);

    const benefits: string[] = [];

    // Check store limit increase
    if (targetLimits.maxStores > currentLimits.maxStores) {
        if (targetLimits.maxStores >= UNLIMITED) {
            benefits.push("Unlimited stores");
        } else {
            benefits.push(`Up to ${targetLimits.maxStores} stores (from ${currentLimits.maxStores})`);
        }
    }

    // Check product limit increase
    if (targetLimits.maxProductsPerStore > currentLimits.maxProductsPerStore) {
        if (targetLimits.maxProductsPerStore >= UNLIMITED) {
            benefits.push("Unlimited products per store");
        } else {
            benefits.push(`Up to ${targetLimits.maxProductsPerStore} products per store (from ${currentLimits.maxProductsPerStore})`);
        }
    }

    // Check image limit increase
    if (targetLimits.maxImagesPerProduct > currentLimits.maxImagesPerProduct) {
        benefits.push(`Up to ${targetLimits.maxImagesPerProduct} images per product (from ${currentLimits.maxImagesPerProduct})`);
    }

    // Check new features
    if (!currentFeatures.aiDescription && targetFeatures.aiDescription) {
        benefits.push("AI Description Generator");
    }

    if (!currentFeatures.orderManagement && targetFeatures.orderManagement) {
        benefits.push("Integrated Order Management System");
    }

    if (!currentFeatures.analytics && targetFeatures.analytics) {
        benefits.push("Analytics Dashboard");
    }

    if (!currentFeatures.messaging && targetFeatures.messaging) {
        benefits.push("Customer Messaging");
    }

    if (!currentFeatures.thirdPartyDelivery && targetFeatures.thirdPartyDelivery) {
        benefits.push("Third-Party Delivery Integration");
    }

    return benefits;
}
