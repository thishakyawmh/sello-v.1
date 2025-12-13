import {
    Section,
    Text,
    Button,
} from "@react-email/components";
import { BaseEmail } from "./base";

interface OrderDeliveredEmailProps {
    customerName: string;
    orderNumber: string;
    storeName: string;
    deliveryDate: string;
    feedbackUrl?: string;
}

export function OrderDeliveredEmail({
    customerName,
    orderNumber,
    storeName,
    deliveryDate,
    feedbackUrl,
}: OrderDeliveredEmailProps) {
    return (
        <BaseEmail
            preview={`Your order ${orderNumber} has been delivered!`}
            title="Order Delivered! 📦"
        >
            <Section style={{ padding: "0 20px" }}>
                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    Hi {customerName},
                </Text>

                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    Great news! Your order from <strong>{storeName}</strong> has been delivered.
                </Text>

                {/* Order Success */}
                <Section
                    style={{
                        backgroundColor: "#ecfdf5",
                        borderRadius: "8px",
                        padding: "25px",
                        marginTop: "20px",
                        textAlign: "center" as const,
                    }}
                >
                    <Text style={{ fontSize: "48px", margin: "0 0 15px 0" }}>
                        ✅
                    </Text>
                    <Text style={{ fontSize: "20px", fontWeight: "700", color: "#059669", margin: "0 0 10px 0" }}>
                        Successfully Delivered!
                    </Text>
                    <Text style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 5px 0" }}>
                        Order #{orderNumber}
                    </Text>
                    <Text style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                        Delivered on {deliveryDate}
                    </Text>
                </Section>

                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6", marginTop: "25px" }}>
                    We hope you love your purchase! If you have any issues with your order,
                    please don't hesitate to contact the store.
                </Text>

                {feedbackUrl && (
                    <>
                        <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6", marginTop: "20px" }}>
                            We'd love to hear about your experience. Your feedback helps us improve!
                        </Text>
                        <Section style={{ textAlign: "center" as const, marginTop: "25px" }}>
                            <Button
                                href={feedbackUrl}
                                style={{
                                    backgroundColor: "#6366f1",
                                    borderRadius: "8px",
                                    color: "#ffffff",
                                    fontSize: "16px",
                                    fontWeight: "600",
                                    textDecoration: "none",
                                    textAlign: "center" as const,
                                    display: "inline-block",
                                    padding: "12px 30px",
                                }}
                            >
                                Leave Feedback
                            </Button>
                        </Section>
                    </>
                )}

                <Text style={{ fontSize: "14px", color: "#6b7280", marginTop: "30px", textAlign: "center" as const }}>
                    Thank you for shopping with {storeName}! 🙏
                </Text>
            </Section>
        </BaseEmail>
    );
}
