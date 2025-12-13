import {
    Section,
    Text,
    Button,
} from "@react-email/components";
import { BaseEmail } from "./base";

interface OrderDeclinedEmailProps {
    customerName: string;
    orderNumber: string;
    storeName: string;
    reason?: string;
    storeUrl?: string;
}

export function OrderDeclinedEmail({
    customerName,
    orderNumber,
    storeName,
    reason,
    storeUrl,
}: OrderDeclinedEmailProps) {
    return (
        <BaseEmail
            preview={`Update on your order ${orderNumber}`}
            title="Order Update"
        >
            <Section style={{ padding: "0 20px" }}>
                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    Hi {customerName},
                </Text>

                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6" }}>
                    We're sorry to inform you that your order from <strong>{storeName}</strong> could not be processed.
                </Text>

                {/* Order Info */}
                <Section
                    style={{
                        backgroundColor: "#fef2f2",
                        borderRadius: "8px",
                        padding: "20px",
                        marginTop: "20px",
                        borderLeft: "4px solid #ef4444",
                    }}
                >
                    <Text style={{ fontSize: "14px", color: "#6b7280", margin: "0 0 5px 0" }}>
                        Order Number
                    </Text>
                    <Text style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937", margin: "0 0 15px 0" }}>
                        #{orderNumber}
                    </Text>
                    <Text style={{ fontSize: "14px", color: "#dc2626", margin: 0 }}>
                        Status: <strong>Declined</strong>
                    </Text>
                </Section>

                {reason && (
                    <Section style={{ marginTop: "20px" }}>
                        <Text style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937", margin: "0 0 10px 0" }}>
                            Reason
                        </Text>
                        <Text style={{ fontSize: "14px", color: "#4b5563", lineHeight: "1.6" }}>
                            {reason}
                        </Text>
                    </Section>
                )}

                <Text style={{ fontSize: "16px", color: "#4b5563", lineHeight: "1.6", marginTop: "25px" }}>
                    No payment has been charged. If you have any questions, please contact
                    the store directly.
                </Text>

                {storeUrl && (
                    <Section style={{ textAlign: "center" as const, marginTop: "30px" }}>
                        <Button
                            href={storeUrl}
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
                            Visit Store
                        </Button>
                    </Section>
                )}

                <Text style={{ fontSize: "14px", color: "#6b7280", marginTop: "30px", textAlign: "center" as const }}>
                    We apologize for any inconvenience caused.
                </Text>
            </Section>
        </BaseEmail>
    );
}
