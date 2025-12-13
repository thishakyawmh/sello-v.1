import {
    Section,
    Text,
    Button,
    Hr,
} from "@react-email/components";
import { BaseEmail } from "./base";

interface OrderItem {
    name: string;
    quantity: number;
    price: number;
    variantName?: string;
}

interface OrderConfirmedEmailProps {
    customerName: string;
    orderNumber: string;
    storeName: string;
    items: OrderItem[];
    total: number;
    currency: string;
    deliveryAddress: string;
    deliveryPartner?: string;
    estimatedDelivery?: string;
    trackOrderUrl?: string;
}

export function OrderConfirmedEmail({
    customerName,
    orderNumber,
    storeName,
    items,
    total,
    currency,
    deliveryAddress,
    deliveryPartner,
    estimatedDelivery,
    trackOrderUrl,
}: OrderConfirmedEmailProps) {
    return (
        <BaseEmail
            preview={`Your order ${orderNumber} has been confirmed!`}
            title="Order Confirmed! 🎉"
        >
            <Section style={{ padding: "0 20px" }}>
                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    Hi {customerName},
                </Text>

                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    Great news! Your order from <strong>{storeName}</strong> has been confirmed
                    and is being prepared for delivery.
                </Text>

                {/* Order Summary */}
                <Section
                    style={{
                        backgroundColor: "#f3f4f6",
                        borderRadius: "8px",
                        padding: "20px",
                        marginTop: "20px",
                    }}
                >
                    <Text style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 10px 0" }}>
                        Order Number
                    </Text>
                    <Text style={{ fontSize: "20px", fontWeight: "700", color: "#1f2937", margin: 0 }}>
                        #{orderNumber}
                    </Text>
                </Section>

                {/* Items */}
                <Section style={{ marginTop: "30px" }}>
                    <Text style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937", margin: "0 0 15px 0" }}>
                        Order Details
                    </Text>
                    {items.map((item, index) => (
                        <Section key={index} style={{ marginBottom: "10px" }}>
                            <Text style={{ fontSize: "14px", color: "#4b5563", margin: 0 }}>
                                {item.quantity}× {item.name}
                                {item.variantName && ` (${item.variantName})`}
                                <span style={{ float: "right" }}>{currency} {item.price.toLocaleString()}</span>
                            </Text>
                        </Section>
                    ))}
                    <Hr style={{ borderColor: "#e5e7eb", margin: "15px 0" }} />
                    <Text style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937", margin: 0 }}>
                        Total: {currency} {total.toLocaleString()}
                    </Text>
                </Section>

                {/* Delivery Info */}
                <Section
                    style={{
                        backgroundColor: "#ecfdf5",
                        borderRadius: "8px",
                        padding: "20px",
                        marginTop: "25px",
                    }}
                >
                    <Text style={{ fontSize: "16px", fontWeight: "600", color: "#059669", margin: "0 0 10px 0" }}>
                        📦 Delivery Information
                    </Text>
                    <Text style={{ fontSize: "14px", color: "#4b5563", margin: "0 0 5px 0" }}>
                        <strong>Address:</strong> {deliveryAddress}
                    </Text>
                    {deliveryPartner && (
                        <Text style={{ fontSize: "14px", color: "#4b5563", margin: "0 0 5px 0" }}>
                            <strong>Courier:</strong> {deliveryPartner}
                        </Text>
                    )}
                    {estimatedDelivery && (
                        <Text style={{ fontSize: "14px", color: "#4b5563", margin: 0 }}>
                            <strong>Estimated Delivery:</strong> {estimatedDelivery}
                        </Text>
                    )}
                </Section>

                {/* Payment Reminder */}
                <Section
                    style={{
                        backgroundColor: "#fef3c7",
                        borderRadius: "8px",
                        padding: "15px 20px",
                        marginTop: "20px",
                    }}
                >
                    <Text style={{ fontSize: "14px", color: "#92400e", margin: 0 }}>
                        💵 <strong>Cash on Delivery:</strong> Please have {currency} {total.toLocaleString()} ready
                        when your order arrives.
                    </Text>
                </Section>

                <Text style={{ fontSize: "14px", color: "#6b7280", marginTop: "30px", textAlign: "center" as const }}>
                    Thank you for shopping with {storeName}!
                </Text>
            </Section>
        </BaseEmail>
    );
}
