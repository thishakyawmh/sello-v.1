"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Store as StoreIcon, Plus, Search, ExternalLink, Settings, Eye } from "lucide-react";
import { Store } from "@/types";
import { Badge } from "@/components/ui/badge";

export default function StoresPage() {
    const router = useRouter();
    const [stores, setStores] = useState<Store[]>([]);
    const [filteredStores, setFilteredStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchStores();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const filtered = stores.filter(
                (store) =>
                    store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    store.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    store.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredStores(filtered);
        } else {
            setFilteredStores(stores);
        }
    }, [searchQuery, stores]);

    const fetchStores = async () => {
        try {
            const response = await fetch("/api/stores");
            const data = await response.json();

            if (data.success) {
                setStores(data.data);
                setFilteredStores(data.data);
            }
        } catch (error) {
            console.error("Error fetching stores:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Stores</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage all your online stores in one place
                    </p>
                </div>
                <Button onClick={() => router.push("/app/stores/new")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Store
                </Button>
            </div>

            {/* Search */}
            {stores.length > 0 && (
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                        placeholder="Search stores by name, slug, or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            )}

            {/* Stores Grid */}
            {filteredStores.length === 0 && searchQuery ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Search className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No stores found matching "{searchQuery}"</p>
                    </CardContent>
                </Card>
            ) : filteredStores.length === 0 ? (
                <Card>
                    <CardHeader>
                        <CardTitle>No Stores Yet</CardTitle>
                        <CardDescription>
                            Create your first store to start selling online
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <StoreIcon className="w-16 h-16 text-muted-foreground" />
                            <p className="text-center text-muted-foreground max-w-md">
                                You haven't created any stores yet. Click the button below to create your first online store!
                            </p>
                            <Button onClick={() => router.push("/app/stores/new")} size="lg">
                                <Plus className="w-4 h-4 mr-2" />
                                Create Your First Store
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredStores.map((store) => (
                        <Card key={store._id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl mb-1">{store.name}</CardTitle>
                                        <CardDescription className="line-clamp-2">
                                            {store.description}
                                        </CardDescription>
                                    </div>
                                    <Badge variant={store.isActive ? "default" : "secondary"}>
                                        {store.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Store URL */}
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <ExternalLink className="w-4 h-4" />
                                    <span className="truncate">sello.com/store/{store.slug}</span>
                                </div>

                                {/* Store Stats */}
                                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Currency</p>
                                        <p className="text-sm font-medium">{store.currency}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Created</p>
                                        <p className="text-sm font-medium">
                                            {new Date(store.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => window.open(`/store/${store.slug}`, "_blank")}
                                    >
                                        <Eye className="w-4 h-4 mr-2" />
                                        View Store
                                    </Button>
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => router.push(`/app/stores/${store._id}`)}
                                    >
                                        <Settings className="w-4 h-4 mr-2" />
                                        Manage
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Results Count */}
            {filteredStores.length > 0 && (
                <p className="text-sm text-muted-foreground text-center">
                    Showing {filteredStores.length} of {stores.length} store{stores.length !== 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
}
