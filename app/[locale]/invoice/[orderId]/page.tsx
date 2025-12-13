"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, Printer, Download, Share2 } from "lucide-react";
import Image from "next/image";

interface InvoiceData {
    _id: string;
    orderNumber: string;
    createdAt: string;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    customerInfo: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
            country: string;
        };
    };
    items: {
        name: string;
        quantity: number;
        price: number;
    }[];
    pricing: {
        subtotal: number;
        discount: number;
        shipping: number;
        tax: number;
        total: number;
    };
    store: {
        name: string;
        email?: string;
        phone?: string;
        address?: string;
        logo?: string;
        currency: string;
    };
}

export default function InvoicePage() {
    const params = useParams();
    const orderId = params.orderId as string;

    const [invoice, setInvoice] = useState<InvoiceData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoice();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId]);

    const fetchInvoice = async () => {
        try {
            const response = await fetch(`/api/public/invoice/${orderId}`);
            const data = await response.json();

            if (data.success) {
                setInvoice(data.data);
            }
        } catch (error) {
            console.error("Error fetching invoice:", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Invoice ${invoice?.orderNumber}`,
                    text: `Invoice for order ${invoice?.orderNumber} from ${invoice?.store.name}`,
                    url: window.location.href,
                });
            } catch (err) {
                console.error("Error sharing:", err);
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="flex items-center justify-center min-h-screen text-muted-foreground">
                Invoice not found
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 print:bg-white print:py-0">
            {/* Actions Bar (Hidden in Print) */}
            <div className="max-w-3xl mx-auto mb-6 px-4 flex justify-end gap-2 print:hidden">
                <Button variant="outline" onClick={handleShare}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                </Button>
                <Button onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-2" />
                    Print / Save PDF
                </Button>
            </div>

            {/* Invoice Paper */}
            <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden print:shadow-none print:rounded-none">
                <div className="p-8 space-y-8">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div>
                            {invoice.store.logo ? (
                                <div className="relative w-24 h-24 mb-4">
                                    <Image
                                        src={invoice.store.logo}
                                        alt={invoice.store.name}
                                        fill
                                        className="object-contain object-left"
                                    />
                                </div>
                            ) : (
                                <h1 className="text-2xl font-bold mb-2">{invoice.store.name}</h1>
                            )}
                            <div className="text-sm text-gray-500 space-y-1">
                                {invoice.store.address && <p>{invoice.store.address}</p>}
                                {invoice.store.email && <p>{invoice.store.email}</p>}
                                {invoice.store.phone && <p>{invoice.store.phone}</p>}
                            </div>
                        </div>
                        <div className="text-right">
                            <h2 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h2>
                            <p className="text-gray-500">#{invoice.orderNumber}</p>
                            <p className="text-sm text-gray-500 mt-1">
                                Date: {new Date(invoice.createdAt).toLocaleDateString()}
                            </p>
                            <div className="mt-4 inline-block px-3 py-1 rounded-full bg-gray-100 text-sm font-medium capitalize">
                                {invoice.paymentStatus}
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Bill To */}
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                Bill To
                            </h3>
                            <div className="text-gray-900 font-medium">
                                {invoice.customerInfo.firstName} {invoice.customerInfo.lastName}
                            </div>
                            <div className="text-sm text-gray-500 mt-1 space-y-1">
                                <p>{invoice.customerInfo.address.street}</p>
                                <p>
                                    {invoice.customerInfo.address.city}, {invoice.customerInfo.address.state}
                                </p>
                                <p>
                                    {invoice.customerInfo.address.zipCode}, {invoice.customerInfo.address.country}
                                </p>
                                <p className="mt-2">{invoice.customerInfo.email}</p>
                                <p>{invoice.customerInfo.phone}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                Payment Method
                            </h3>
                            <p className="text-gray-900 capitalize">{invoice.paymentMethod.replace("_", " ")}</p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="mt-8">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="py-3 text-sm font-semibold text-gray-500 uppercase tracking-wider">
                                        Item
                                    </th>
                                    <th className="py-3 text-sm font-semibold text-gray-500 uppercase tracking-wider text-right">
                                        Qty
                                    </th>
                                    <th className="py-3 text-sm font-semibold text-gray-500 uppercase tracking-wider text-right">
                                        Price
                                    </th>
                                    <th className="py-3 text-sm font-semibold text-gray-500 uppercase tracking-wider text-right">
                                        Total
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {invoice.items.map((item, index) => (
                                    <tr key={index}>
                                        <td className="py-4 text-gray-900">{item.name}</td>
                                        <td className="py-4 text-right text-gray-900">{item.quantity}</td>
                                        <td className="py-4 text-right text-gray-900">
                                            {invoice.store.currency} {item.price.toLocaleString()}
                                        </td>
                                        <td className="py-4 text-right text-gray-900 font-medium">
                                            {invoice.store.currency} {(item.price * item.quantity).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end mt-8">
                        <div className="w-64 space-y-3">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Subtotal</span>
                                <span>
                                    {invoice.store.currency} {invoice.pricing.subtotal.toLocaleString()}
                                </span>
                            </div>
                            {invoice.pricing.discount > 0 && (
                                <div className="flex justify-between text-sm text-green-600">
                                    <span>Discount</span>
                                    <span>
                                        - {invoice.store.currency} {invoice.pricing.discount.toLocaleString()}
                                    </span>
                                </div>
                            )}
                            {invoice.pricing.shipping > 0 && (
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Shipping</span>
                                    <span>
                                        {invoice.store.currency} {invoice.pricing.shipping.toLocaleString()}
                                    </span>
                                </div>
                            )}
                            {invoice.pricing.tax > 0 && (
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Tax</span>
                                    <span>
                                        {invoice.store.currency} {invoice.pricing.tax.toLocaleString()}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t border-gray-200">
                                <span>Total</span>
                                <span>
                                    {invoice.store.currency} {invoice.pricing.total.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
                        <p>Thank you for your business!</p>
                        <p className="mt-1">
                            Generated by Sello • {new Date().toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
