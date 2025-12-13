"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Save, Trash2, Sparkles, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Product, UpdateProductInput } from "@/types";
import { ImageUpload } from "@/components/platform/image-upload";
import { AIGenerator } from "@/components/platform/ai-generator";
import { PlanType, getPlanLimits, hasAIDescription } from "@/lib/config/pricing";
import { getPlanDisplayInfo } from "@/lib/plan-utils";

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;
    const productId = params.productId as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [product, setProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState<UpdateProductInput>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [userPlan, setUserPlan] = useState<PlanType>("free");

    // Plan-based limits
    const planLimits = getPlanLimits(userPlan);
    const canUseAI = hasAIDescription(userPlan);
    const planInfo = getPlanDisplayInfo(userPlan);



    const fetchData = useCallback(async () => {
        try {
            // Fetch product and plan in parallel
            const [productRes, planRes] = await Promise.all([
                fetch(`/api/stores/${storeId}/products/${productId}`),
                fetch("/api/user/plan"),
            ]);

            const productData = await productRes.json();
            const planData = await planRes.json();

            if (planData.success && planData.plan) {
                setUserPlan(planData.plan.type || "free");
            }

            if (productData.success) {
                setProduct(productData.data);
                setFormData({
                    name: productData.data.name,
                    description: productData.data.description,
                    price: productData.data.price,
                    compareAtPrice: productData.data.compareAtPrice,
                    images: productData.data.images,
                    sku: productData.data.sku,
                    stock: productData.data.stock,
                    trackInventory: productData.data.trackInventory,
                    isActive: productData.data.isActive,
                    isFeatured: productData.data.isFeatured,
                });
            } else {
                toast.error("Product not found");
                router.push(`/app/stores/${storeId}/products`);
            }
        } catch (error) {
            console.error("Error fetching product:", error);
            toast.error("Failed to load product");
            router.push(`/app/stores/${storeId}/products`);
        } finally {
            setLoading(false);
        }
    }, [storeId, productId, router]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleImageChange = (urls: string | string[]) => {
        const newImages = Array.isArray(urls) ? urls : [urls];

        // Enforce plan-based image limit
        if (newImages.length > planLimits.maxImagesPerProduct) {
            toast.error(`Your ${planInfo.name} plan allows up to ${planLimits.maxImagesPerProduct} images per product`);
            return;
        }

        setFormData({ ...formData, images: newImages });
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.name?.trim()) newErrors.name = "Product name is required";
        if (!formData.description?.trim()) newErrors.description = "Description is required";
        if (formData.price !== undefined && formData.price <= 0) {
            newErrors.price = "Price must be greater than 0";
        }
        if (
            formData.compareAtPrice &&
            formData.price &&
            formData.compareAtPrice <= formData.price
        ) {
            newErrors.compareAtPrice = "Compare price must be greater than selling price";
        }
        if (formData.stock !== undefined && formData.stock < 0) {
            newErrors.stock = "Stock cannot be negative";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setSaving(true);
        try {
            const response = await fetch(`/api/stores/${storeId}/products/${productId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Product updated successfully!");
                router.push(`/app/stores/${storeId}/products`);
            } else {
                toast.error(data.error || "Failed to update product");
            }
        } catch (error) {
            console.error("Error updating product:", error);
            toast.error("An error occurred while updating the product");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
            return;
        }

        setDeleting(true);
        try {
            const response = await fetch(`/api/stores/${storeId}/products/${productId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Product deleted successfully");
                router.push(`/app/stores/${storeId}/products`);
            } else {
                toast.error(data.error || "Failed to delete product");
            }
        } catch (error) {
            console.error("Error deleting product:", error);
            toast.error("An error occurred");
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!product) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/app/stores/${storeId}/products`)}
                    className="mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Products
                </Button>
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold tracking-tight">Edit Product</h1>
                            <Badge className={planInfo.badgeColor}>{planInfo.name}</Badge>
                        </div>
                        <p className="text-muted-foreground mt-1">Update product details</p>
                    </div>
                    <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                        {deleting ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Product
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <Card>
                    <CardHeader>
                        <CardTitle>Basic Information</CardTitle>
                        <CardDescription>Essential product details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Product Name *</Label>
                            <Input
                                id="name"
                                placeholder="e.g., Premium Cotton T-Shirt"
                                value={formData.name || ""}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={errors.name ? "border-destructive" : ""}
                            />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="description">Description *</Label>
                                {canUseAI ? (
                                    <AIGenerator
                                        type="product_description"
                                        context={{ name: formData.name }}
                                        onGenerate={(content) => setFormData({ ...formData, description: content })}
                                    />
                                ) : (
                                    <Badge variant="outline" className="gap-1 text-xs">
                                        <Sparkles className="w-3 h-3" />
                                        AI (Starter+)
                                    </Badge>
                                )}
                            </div>
                            <Textarea
                                id="description"
                                placeholder="Describe your product in detail..."
                                value={formData.description || ""}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={5}
                                className={errors.description ? "border-destructive" : ""}
                            />
                            {errors.description && (
                                <p className="text-sm text-destructive">{errors.description}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">Price *</Label>
                                <Input
                                    id="price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    value={formData.price || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                                    }
                                    className={errors.price ? "border-destructive" : ""}
                                />
                                {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="compareAtPrice">Compare at Price (Optional)</Label>
                                <Input
                                    id="compareAtPrice"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    value={formData.compareAtPrice || ""}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            compareAtPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                                        })
                                    }
                                    className={errors.compareAtPrice ? "border-destructive" : ""}
                                />
                                {errors.compareAtPrice && (
                                    <p className="text-sm text-destructive">{errors.compareAtPrice}</p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Product Images - Plan-based limit */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Product Images</CardTitle>
                                <CardDescription>
                                    Upload up to {planLimits.maxImagesPerProduct} product images
                                </CardDescription>
                            </div>
                            <Badge variant="outline">
                                {(formData.images || []).length}/{planLimits.maxImagesPerProduct}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ImageUpload
                            value={formData.images || []}
                            onChange={handleImageChange}
                            endpoint="productImages"
                            multiple
                            maxFiles={planLimits.maxImagesPerProduct}
                        />
                        {(formData.images || []).length >= planLimits.maxImagesPerProduct && userPlan !== "enterprise" && (
                            <div className="flex items-start gap-2 mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-800 dark:text-amber-200">
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p className="text-sm">
                                    You've reached the image limit for your {planInfo.name} plan.
                                    <Button
                                        variant="link"
                                        className="text-amber-800 dark:text-amber-200 p-0 h-auto ml-1"
                                        onClick={() => router.push("/app/billing")}
                                    >
                                        Upgrade for more images.
                                    </Button>
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Inventory */}
                <Card>
                    <CardHeader>
                        <CardTitle>Inventory</CardTitle>
                        <CardDescription>Manage stock and SKU</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="sku">SKU (Optional)</Label>
                                <Input
                                    id="sku"
                                    placeholder="e.g., TSHIRT-BLK-M"
                                    value={formData.sku || ""}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="stock">Stock Quantity *</Label>
                                <Input
                                    id="stock"
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={formData.stock || ""}
                                    onChange={(e) =>
                                        setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })
                                    }
                                    className={errors.stock ? "border-destructive" : ""}
                                />
                                {errors.stock && <p className="text-sm text-destructive">{errors.stock}</p>}
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Track Inventory</Label>
                                <p className="text-sm text-muted-foreground">
                                    Automatically track stock levels
                                </p>
                            </div>
                            <Switch
                                checked={formData.trackInventory}
                                onCheckedChange={(checked) =>
                                    setFormData({ ...formData, trackInventory: checked })
                                }
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Product Status */}
                <Card>
                    <CardHeader>
                        <CardTitle>Product Status</CardTitle>
                        <CardDescription>Control product visibility</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Active</Label>
                                <p className="text-sm text-muted-foreground">
                                    Make this product visible in your store
                                </p>
                            </div>
                            <Switch
                                checked={formData.isActive}
                                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Featured Product</Label>
                                <p className="text-sm text-muted-foreground">
                                    Show this product in featured sections
                                </p>
                            </div>
                            <Switch
                                checked={formData.isFeatured}
                                onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Marketing Tools - Only show if canUseAI */}
                {canUseAI && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Marketing Tools</CardTitle>
                            <CardDescription>Generate content to promote this product</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Social Media Caption</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Generate engaging captions for Instagram/Facebook
                                    </p>
                                </div>
                                <AIGenerator
                                    type="marketing_caption"
                                    context={{
                                        name: formData.name,
                                        description: formData.description,
                                    }}
                                    trigger={
                                        <Button variant="outline" size="sm" type="button">
                                            <Sparkles className="w-4 h-4 mr-2 text-purple-500" />
                                            Generate Caption
                                        </Button>
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Submit Buttons */}
                <div className="flex justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push(`/app/stores/${storeId}/products`)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Save Changes
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
