"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Package } from "lucide-react";
import { Product } from "@/types";
import Image from "next/image";
import { RightSidebarAd, BottomAdBar } from "@/components/ads/platform-ad";

interface StoreData {
    _id: string;
    name: string;
    description: string;
    slug: string;
    logo?: string;
    banner?: string;
    contactEmail?: string;
    contactPhone?: string;
    whatsappNumber?: string;
    currency: string;
    productCount: number;
}

export interface StoreClientPageProps {
    store: StoreData;
    initialProducts: Product[];
    showAds?: boolean;
}

export function StoreClientPage({ store, initialProducts, showAds = false }: StoreClientPageProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [products] = useState<Product[]>(initialProducts);

    const filteredProducts = searchQuery
        ? products.filter(
            (p) =>
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.description.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : products;

    return (
        <div className={`min-h-screen bg-background ${showAds ? 'lg:pr-48' : ''}`}>
            {store.banner && (
                <div className="relative w-full h-64 md:h-80 bg-muted">
                    <Image
                        src={store.banner}
                        alt={store.name}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    {store.logo && (
                        <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-background shadow-lg overflow-hidden bg-white">
                            <Image
                                src={store.logo}
                                alt={store.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                    )}

                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold">{store.name}</h1>
                        <p className="text-muted-foreground mt-2 text-lg">{store.description}</p>
                        <div className="flex flex-wrap gap-2 mt-4">
                            <Badge variant="secondary">
                                <Package className="w-3 h-3 mr-1" />
                                {store.productCount} Products
                            </Badge>
                            <Badge variant="secondary">{store.currency}</Badge>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {filteredProducts.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-16">
                            <Package className="w-16 h-16 text-muted-foreground mb-4" />
                            <p className="text-muted-foreground text-lg">
                                {searchQuery ? "No products found" : "No products available yet"}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProducts.map((product) => (
                                <Card
                                    key={product._id}
                                    className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden group"
                                    onClick={() => router.push(`/store/${store.slug}/product/${product._id}`)}
                                >
                                    <div className="relative aspect-square bg-muted overflow-hidden">
                                        {product.images?.[0] ? (
                                            <Image
                                                src={product.images[0]}
                                                alt={product.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Package className="w-16 h-16 text-muted-foreground" />
                                            </div>
                                        )}
                                        {product.isFeatured && (
                                            <Badge className="absolute top-2 right-2">Featured</Badge>
                                        )}
                                        {product.compareAtPrice && (
                                            <Badge variant="destructive" className="absolute top-2 left-2">
                                                Sale
                                            </Badge>
                                        )}
                                    </div>

                                    <CardContent className="p-4">
                                        <h3 className="font-semibold text-lg line-clamp-2 mb-2">{product.name}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl font-bold">
                                                {store.currency} {product.price.toFixed(2)}
                                            </span>
                                            {product.compareAtPrice && (
                                                <span className="text-sm text-muted-foreground line-through">
                                                    {store.currency} {product.compareAtPrice.toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                        {product.stock > 0 ? (
                                            <Badge variant="secondary" className="mt-2">
                                                {product.stock} in stock
                                            </Badge>
                                        ) : (
                                            <Badge variant="destructive" className="mt-2">
                                                Out of stock
                                            </Badge>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <p className="text-center text-muted-foreground mt-8">
                            Showing {filteredProducts.length} of {products.length} products
                        </p>
                    </>
                )}
            </div>

            <footer className={`border-t mt-16 ${showAds ? 'pb-20' : ''}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-muted-foreground">
                    <p>© {new Date().getFullYear()} {store.name}. Powered by Sello.</p>
                </div>
            </footer>

            {showAds && (
                <>
                    <RightSidebarAd />
                    <BottomAdBar />
                </>
            )}
        </div>
    );
}
