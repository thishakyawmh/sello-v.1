import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Store from "@/models/store";
import { StoreNavbar } from "@/components/store/store-navbar";

export default async function StoreLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ storeSlug: string }>;
}) {
    const { storeSlug } = await params;

    await connectDB();
    const store = await Store.findOne({ slug: storeSlug }).select("name logo slug").lean();

    if (!store) {
        notFound();
    }

    const serializedStore = {
        _id: (store as any)._id.toString(),
        name: (store as any).name,
        logo: (store as any).logo,
        slug: (store as any).slug
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <StoreNavbar store={serializedStore} />
            <main className="flex-1">{children}</main>
        </div>
    );
}
