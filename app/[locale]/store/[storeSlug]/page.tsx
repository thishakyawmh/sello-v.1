import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import Product from "@/models/product";
import User from "@/models/user";
import { StoreClientPage } from "./store-client-page";
import { Metadata } from "next";
import { showsAds, PlanType } from "@/lib/config/pricing";

interface PageProps {
    params: Promise<{
        storeSlug: string;
    }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { storeSlug } = await params;
    await connectDB();

    const store = await Store.findOne({ slug: storeSlug, isActive: true }).lean() as any;

    if (!store) {
        return {
            title: "Store Not Found | Sello",
        };
    }

    return {
        title: `${store.name} | Sello Store`,
        description: store.description,
        openGraph: {
            title: store.name,
            description: store.description,
            images: store.banner ? [store.banner] : store.logo ? [store.logo] : [],
        },
    };
}

export default async function StorePage({ params }: PageProps) {
    const { storeSlug } = await params;
    await connectDB();

    // Fetch Store
    const store = await Store.findOne({
        slug: storeSlug,
        isActive: true,
    }).lean() as any;

    if (!store) {
        notFound();
    }

    // Get the store owner's plan to determine if ads should be shown
    let shouldShowAds = true; // Default to showing ads (Free plan)
    if (store.sellerId) {
        const storeOwner = await User.findOne({ id: store.sellerId }).lean() as any;
        if (storeOwner?.plan?.type) {
            shouldShowAds = showsAds(storeOwner.plan.type as PlanType);
        }
    }

    // Get product count
    const productCount = await Product.countDocuments({
        storeId: store._id.toString(),
        isActive: true,
    });

    // Fetch Products (Initial batch of 50)
    const products = await Product.find({
        storeId: store._id.toString(),
        isActive: true,
    })
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(50)
        .lean() as any[];

    // Serialize Data for Client Component
    const serializedStore = {
        _id: store._id.toString(),
        name: store.name,
        description: store.description,
        slug: store.slug,
        logo: store.logo,
        banner: store.banner,
        contactEmail: store.contactEmail,
        contactPhone: store.contactPhone,
        whatsappNumber: store.whatsappNumber,
        currency: store.currency,
        productCount,
    };

    const serializedProducts = products.map((p) => ({
        ...p,
        _id: p._id.toString(),
        storeId: p.storeId.toString(),
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
    }));

    return (
        <StoreClientPage
            store={serializedStore}
            initialProducts={serializedProducts}
            showAds={shouldShowAds}
        />
    );
}

