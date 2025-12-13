/**
 * SELLO PRICING PLANS CONFIGURATION
 * 4 tiers: Free, Starter, Business, Enterprise
 */

/**
 * PAYMENT PROVIDER CONFIGURATION
 */
export const paymentProvider: "stripe" | "lemonsqueezy" | "webxpay" = "lemonsqueezy";

/**
 * CURRENCY CONFIGURATION
 */
export const DEFAULT_CURRENCY = "usd";
export const DEFAULT_CURRENCY_SYMBOL = "$";

/**
 * Plan Types
 */
export type PlanType = "free" | "starter" | "business" | "enterprise";

/**
 * Plan Limits Interface
 */
export interface PlanLimits {
  maxStores: number;
  maxProductsPerStore: number;
  maxImagesPerProduct: number;
}

/**
 * Plan Features Interface
 */
export interface PlanFeatures {
  aiDescription: boolean;
  orderManagement: boolean;
  analytics: boolean;
  messaging: boolean;
  thirdPartyDelivery: boolean;
  whatsappOrdering: boolean; // Free/Starter only
  showAds: boolean; // Free plan shows ads
}

/**
 * Complete Plan Configuration
 */
export interface SelloPlan {
  id: PlanType;
  name: string;
  description: string;
  price: string;
  currency: string;
  currencySymbol: string;
  billingCycle: "monthly" | "yearly" | "free";
  priceId: string; // Stripe price ID
  variantId: string; // Lemon Squeezy variant ID
  limits: PlanLimits;
  features: PlanFeatures;
  popular?: boolean;
  displayButtonName: string;
  featureList: string[]; // For display on pricing page
}

/**
 * Unlimited value constant
 */
export const UNLIMITED = 999999;

/**
 * SELLO PRICING PLANS
 */
export const SelloPlans: SelloPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "Perfect for getting started with your online store",
    price: "0",
    currency: "usd",
    currencySymbol: "$",
    billingCycle: "free",
    priceId: "",
    variantId: "",
    limits: {
      maxStores: 1,
      maxProductsPerStore: 10,
      maxImagesPerProduct: 3,
    },
    features: {
      aiDescription: false,
      orderManagement: false,
      analytics: false,
      messaging: false,
      thirdPartyDelivery: false,
      whatsappOrdering: true,
      showAds: true, // Free plan shows ads
    },
    displayButtonName: "Get Started Free",
    featureList: [
      "1 Online Store",
      "Up to 10 Products",
      "3 Images per Product",
      "Order via WhatsApp",
      "Basic Store Customization",
      "Ads Displayed",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    description: "Great for growing sellers with AI-powered features",
    price: "9",
    currency: "usd",
    currencySymbol: "$",
    billingCycle: "monthly",
    priceId: "", // Add Stripe price ID
    variantId: "", // Add Lemon Squeezy variant ID
    limits: {
      maxStores: 5,
      maxProductsPerStore: 50,
      maxImagesPerProduct: 5,
    },
    features: {
      aiDescription: true,
      orderManagement: false,
      analytics: false,
      messaging: false,
      thirdPartyDelivery: false,
      whatsappOrdering: true,
      showAds: false, // Paid plans are ad-free
    },
    displayButtonName: "Start Growing",
    featureList: [
      "Up to 5 Stores",
      "Up to 50 Products per Store",
      "5 Images per Product",
      "Order via WhatsApp",
      "AI Description Generator",
      "Priority Support",
      "No Ads",
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "Complete solution for serious sellers",
    price: "29",
    currency: "usd",
    currencySymbol: "$",
    billingCycle: "monthly",
    priceId: "", // Add Stripe price ID
    variantId: "", // Add Lemon Squeezy variant ID
    popular: true,
    limits: {
      maxStores: 100,
      maxProductsPerStore: 1000,
      maxImagesPerProduct: 7,
    },
    features: {
      aiDescription: true,
      orderManagement: true,
      analytics: true,
      messaging: true,
      thirdPartyDelivery: false,
      whatsappOrdering: false,
      showAds: false, // Paid plans are ad-free
    },
    displayButtonName: "Go Business",
    featureList: [
      "Up to 100 Stores",
      "Up to 1,000 Products per Store",
      "7 Images per Product",
      "Integrated Order Management",
      "Analytics Dashboard",
      "Customer Messaging",
      "AI Description Generator",
      "Email Notifications",
      "No Ads",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Full automation with 3rd party delivery partners",
    price: "79",
    currency: "usd",
    currencySymbol: "$",
    billingCycle: "monthly",
    priceId: "", // Add Stripe price ID
    variantId: "", // Add Lemon Squeezy variant ID
    limits: {
      maxStores: UNLIMITED,
      maxProductsPerStore: UNLIMITED,
      maxImagesPerProduct: 15,
    },
    features: {
      aiDescription: true,
      orderManagement: true,
      analytics: true,
      messaging: true,
      thirdPartyDelivery: true,
      whatsappOrdering: false,
      showAds: false, // Paid plans are ad-free
    },
    displayButtonName: "Go Enterprise",
    featureList: [
      "Unlimited Stores",
      "Unlimited Products",
      "15 Images per Product",
      "All Business Features",
      "3rd Party Delivery Integration",
      "PickMe Flash, Pronto, Koombiyo",
      "Prompt Express, Domex & more",
      "Automated Delivery Tracking",
      "Advanced Analytics & Reports",
      "Priority 24/7 Support",
      "No Ads",
    ],
  },
];

/**
 * Get plan by ID
 */
export function getPlanById(planId: PlanType): SelloPlan | undefined {
  return SelloPlans.find((plan) => plan.id === planId);
}

/**
 * Get plan limits by plan type
 */
export function getPlanLimits(planType: PlanType): PlanLimits {
  const plan = getPlanById(planType);
  return plan?.limits || SelloPlans[0].limits; // Default to free plan limits
}

/**
 * Get plan features by plan type
 */
export function getPlanFeatures(planType: PlanType): PlanFeatures {
  const plan = getPlanById(planType);
  return plan?.features || SelloPlans[0].features; // Default to free plan features
}

/**
 * Check if plan has order management (Business/Enterprise only)
 */
export function hasOrderManagement(planType: PlanType): boolean {
  return getPlanFeatures(planType).orderManagement;
}

/**
 * Check if plan uses WhatsApp ordering (Free/Starter only)
 */
export function usesWhatsAppOrdering(planType: PlanType): boolean {
  return getPlanFeatures(planType).whatsappOrdering;
}

/**
 * Check if plan has analytics (Business/Enterprise only)
 */
export function hasAnalytics(planType: PlanType): boolean {
  return getPlanFeatures(planType).analytics;
}

/**
 * Check if plan has messaging (Business/Enterprise only)
 */
export function hasMessaging(planType: PlanType): boolean {
  return getPlanFeatures(planType).messaging;
}

/**
 * Check if plan has AI description (Starter and above)
 */
export function hasAIDescription(planType: PlanType): boolean {
  return getPlanFeatures(planType).aiDescription;
}

/**
 * Check if plan shows ads (Free plan only)
 */
export function showsAds(planType: PlanType): boolean {
  return getPlanFeatures(planType).showAds;
}

/**
 * Credits configuration
 */
export const Credits = {
  freeCredits: 10,
  perCreditPrice: "0.12",
  plans: [] as {
    title: string;
    price: string;
    priceId: string;
    variantId: string;
    credits: number;
  }[],
};

export const isUsedCredits = false;

/**
 * Alternative pricing interface
 */
export interface PricingPlanTypes {
  id: string;
  name: string;
  type: "payment" | "subscription";
  price: string;
  currency: string;
  currencySymbol?: string;
  billingCycle?: string;
  priceId: string;
  variantId?: string;
  features: { active: boolean; title: string }[];
  popular?: boolean;
  link?: string;
  description?: string;
  trial?: number;
  isFreeCredits?: number;
  displayButtonName?: string;
}

/**
 * Pricing plans in alternative format
 */
export const PricingPlans: PricingPlanTypes[] = SelloPlans.map((plan) => ({
  id: plan.id,
  name: plan.name,
  type: plan.billingCycle === "free" ? "payment" : "subscription",
  price: plan.price,
  currency: plan.currency,
  currencySymbol: plan.currencySymbol,
  billingCycle: plan.billingCycle,
  priceId: plan.priceId,
  variantId: plan.variantId,
  features: plan.featureList.map((f) => ({ active: true, title: f })),
  popular: plan.popular,
  description: plan.description,
  displayButtonName: plan.displayButtonName,
}));
