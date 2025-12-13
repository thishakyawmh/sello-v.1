import { Metadata } from "next";
import { SiteSettings } from "./settings";

const SEO_CONFIG: Metadata = {
  title: {
    template: `%s | ${SiteSettings.name}`,
    default: "Sello - Light Up Your Online Store",
  },
  description:
    "The complete e-commerce platform for sellers. Manage stores, customers, orders, and invoices with AI-powered tools. Create stunning online stores in minutes.",
  keywords:
    "ecommerce, online store, store builder, crm, order management, invoicing, ai tools, product descriptions, selling platform",
  openGraph: {
    type: "website",
    siteName: "Sello",
    locale: "en_US",
    url: "https://sello.online",
    title: "Sello - Light Up Your Online Store",
    description:
      "The complete e-commerce platform for sellers. Manage stores, customers, orders, and invoices with AI-powered tools. Create stunning online stores in minutes.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Sello - Light Up Your Online Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@SelloApp",
    title: "Sello - Light Up Your Online Store",
    description:
      "The complete e-commerce platform for sellers. Manage stores, customers, orders, and invoices with AI-powered tools.",
    images: ["/og-image.jpg"],
  },
};

export default SEO_CONFIG;
