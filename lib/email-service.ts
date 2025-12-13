/**
 * Email Service for sending order notifications
 * Uses React Email templates with Resend or Nodemailer
 */

import { OrderConfirmedEmail } from "@/lib/email-templates/order-confirmed";
import { OrderDeclinedEmail } from "@/lib/email-templates/order-declined";
import { OrderDeliveredEmail } from "@/lib/email-templates/order-delivered";
import { render } from "@react-email/render";

// Email provider configuration
const EMAIL_FROM = process.env.EMAIL_FROM || "Sello <noreply@sello.com>";
const RESEND_API_KEY = process.env.RESEND_API_KEY;

interface OrderItem {
    name: string;
    quantity: number;
    price: number;
    variantName?: string;
}

interface OrderEmailData {
    customerEmail: string;
    customerName: string;
    orderNumber: string;
    storeName: string;
    items: OrderItem[];
    total: number;
    currency: string;
    deliveryAddress: string;
    deliveryPartner?: string;
    estimatedDelivery?: string;
    storeUrl?: string;
    declineReason?: string;
    deliveryDate?: string;
}

/**
 * Send email using Resend API
 */
async function sendWithResend(to: string, subject: string, html: string) {
    if (!RESEND_API_KEY) {
        console.log(`[Email - DEV MODE] Would send to ${to}: ${subject}`);
        return { success: true, dev: true };
    }

    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: EMAIL_FROM,
                to,
                subject,
                html,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Resend API error:", data);
            return { success: false, error: data };
        }

        return { success: true, id: data.id };
    } catch (error) {
        console.error("Email send error:", error);
        return { success: false, error };
    }
}

/**
 * Send Order Confirmed Email
 */
export async function sendOrderConfirmedEmail(data: OrderEmailData) {
    const html = await render(
        OrderConfirmedEmail({
            customerName: data.customerName,
            orderNumber: data.orderNumber,
            storeName: data.storeName,
            items: data.items,
            total: data.total,
            currency: data.currency,
            deliveryAddress: data.deliveryAddress,
            deliveryPartner: data.deliveryPartner,
            estimatedDelivery: data.estimatedDelivery,
        })
    );

    return sendWithResend(
        data.customerEmail,
        `Order Confirmed! #${data.orderNumber} - ${data.storeName}`,
        html
    );
}

/**
 * Send Order Declined Email
 */
export async function sendOrderDeclinedEmail(data: OrderEmailData) {
    const html = await render(
        OrderDeclinedEmail({
            customerName: data.customerName,
            orderNumber: data.orderNumber,
            storeName: data.storeName,
            reason: data.declineReason,
            storeUrl: data.storeUrl,
        })
    );

    return sendWithResend(
        data.customerEmail,
        `Order Update #${data.orderNumber} - ${data.storeName}`,
        html
    );
}

/**
 * Send Order Delivered Email
 */
export async function sendOrderDeliveredEmail(data: OrderEmailData) {
    const html = await render(
        OrderDeliveredEmail({
            customerName: data.customerName,
            orderNumber: data.orderNumber,
            storeName: data.storeName,
            deliveryDate: data.deliveryDate || new Date().toLocaleDateString(),
        })
    );

    return sendWithResend(
        data.customerEmail,
        `Order Delivered! #${data.orderNumber} - ${data.storeName}`,
        html
    );
}

/**
 * Helper to format delivery address from order
 */
export function formatDeliveryAddress(address: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
}): string {
    const parts = [
        address.street,
        address.city,
        address.state,
        address.zipCode,
        address.country,
    ].filter(Boolean);

    return parts.join(", ");
}
