import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Product from "@/models/product";
import Store from "@/models/store";
import User from "@/models/user";
import ProductClientPage from "./product-client-page";
import { Metadata } from "next";
import { PlanType, showsAds } from "@/lib/config/pricing";

interface PageProps {
    params: Promise<{
        storeSlug: string;
        productId: string;
    }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { productId } = await params;
    await connectDB();

    const product = await Product.findById(productId).select("name description images").lean() as any;

    if (!product) {
        return {
            title: "Product Not Found | Sello",
        };
    }

    return {
        title: `${product.name} | Sello`,
        description: product.description.substring(0, 160),
        openGraph: {
            title: product.name,
            description: product.description.substring(0, 160),
            images: product.images && product.images.length > 0 ? [product.images[0]] : [],
        },
    };
}

export default async function ProductPage({ params }: PageProps) {
    const { storeSlug, productId } = await params;
    await connectDB();

    // Fetch Product
    const product = await Product.findOne({ _id: productId, isActive: true }).lean() as any;

    if (!product) {
        notFound();
    }

    // Fetch Store with whatsappNumber for ordering
    const store = await Store.findById(product.storeId).select("name slug currency whatsappNumber sellerId").lean() as any;

    if (!store) {
        notFound();
    }

    // Check if store slug matches params
    if (store.slug !== storeSlug) {
        notFound();
    }

    // Fetch seller's plan to determine store capabilities
    let sellerPlan: PlanType = "free";
    let shouldShowAds = true; // Default to showing ads (free plan)
    try {
        const seller = await User.findOne({ id: store.sellerId }).select("plan").lean() as any;
        if (seller?.plan?.type) {
            sellerPlan = seller.plan.type as PlanType;
            shouldShowAds = showsAds(sellerPlan);
        }
    } catch (error) {
        console.error("Error fetching seller plan:", error);
        // Default to free plan on error
    }

    // Serialize
    const serializedProduct = {
        ...product,
        _id: product._id.toString(),
        storeId: product.storeId.toString(),
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
        variants: product.variants ? product.variants.map((v: any) => ({
            ...v,
            _id: v._id ? v._id.toString() : undefined
        })) : [],
        store: {
            _id: store._id.toString(),
            name: store.name,
            slug: store.slug,
            currency: store.currency,
            whatsappNumber: store.whatsappNumber || "",
        }
    };

    return (
        <ProductClientPage
            product={serializedProduct}
            storeSlug={storeSlug}
            storePlan={sellerPlan}
            showAds={shouldShowAds}
        />
    );
}
