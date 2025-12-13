"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Save, Plus, Trash2, AlertCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { CreateProductInput, ProductVariant } from "@/types";
import { ImageUpload } from "@/components/platform/image-upload";
import { AIGenerator } from "@/components/platform/ai-generator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PlanType, getPlanLimits, hasAIDescription } from "@/lib/config/pricing";
import { canAddProduct, getPlanDisplayInfo } from "@/lib/plan-utils";
import { UpgradePrompt } from "@/components/upgrade-prompt";

export default function NewProductPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [userPlan, setUserPlan] = useState<PlanType>("free");
    const [productCount, setProductCount] = useState(0);
    const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

    const [formData, setFormData] = useState<CreateProductInput>({
        name: "",
        description: "",
        price: 0,
        compareAtPrice: undefined,
        images: [],
        sku: "",
        stock: 0,
        trackInventory: true,
        isActive: true,
        isFeatured: false,
        variants: [],
    });

    const [newVariant, setNewVariant] = useState<ProductVariant>({
        name: "",
        price: 0,
        stock: 0,
        sku: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    // Plan-based limits
    const planLimits = getPlanLimits(userPlan);
    const canUseAI = hasAIDescription(userPlan);
    const planInfo = getPlanDisplayInfo(userPlan);

    const fetchPlanAndProducts = useCallback(async () => {
        try {
            const [planRes, storeRes] = await Promise.all([
                fetch("/api/user/plan"),
                fetch(`/api/stores/${storeId}`),
            ]);

            const planData = await planRes.json();
            const storeData = await storeRes.json();

            if (planData.success && planData.plan) {
                setUserPlan(planData.plan.type || "free");
            }

            if (storeData.success && storeData.data?.stats) {
                setProductCount(storeData.data.stats.productCount || 0);
            }

            // Check if user can add more products
            const plan = planData.plan?.type || "free";
            const count = storeData.data?.stats?.productCount || 0;
            const check = canAddProduct(plan, count);

            if (!check.allowed) {
                setShowUpgradePrompt(true);
            }
        } catch (error) {
            console.error("Error fetching plan/products:", error);
        } finally {
            setPageLoading(false);
        }
    }, [storeId]);

    useEffect(() => {
        fetchPlanAndProducts();
    }, [fetchPlanAndProducts]);

    const handleAddVariant = () => {
        if (!newVariant.name) {
            toast.error("Variant name is required");
            return;
        }

        setFormData({
            ...formData,
            variants: [...(formData.variants || []), newVariant],
        });

        setNewVariant({
            name: "",
            price: formData.price,
            stock: 0,
            sku: "",
        });
    };

    const handleRemoveVariant = (index: number) => {
        const updatedVariants = [...(formData.variants || [])];
        updatedVariants.splice(index, 1);
        setFormData({ ...formData, variants: updatedVariants });
    };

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

        if (!formData.name.trim()) newErrors.name = "Product name is required";
        if (!formData.description.trim()) newErrors.description = "Description is required";
        if (formData.price <= 0) newErrors.price = "Price must be greater than 0";
        if (formData.compareAtPrice && formData.compareAtPrice <= formData.price) {
            newErrors.compareAtPrice = "Compare price must be greater than selling price";
        }
        if (formData.stock < 0) newErrors.stock = "Stock cannot be negative";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Check product limit again before submit
        const check = canAddProduct(userPlan, productCount);
        if (!check.allowed) {
            setShowUpgradePrompt(true);
            return;
        }

        if (!validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/stores/${storeId}/products`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Product created successfully!");
                router.push(`/app/stores/${storeId}/products`);
            } else {
                toast.error(data.error || "Failed to create product");
            }
        } catch (error) {
            console.error("Error creating product:", error);
            toast.error("An error occurred while creating the product");
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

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
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold tracking-tight">Add New Product</h1>
                    <Badge className={planInfo.badgeColor}>{planInfo.name}</Badge>
                </div>
                <p className="text-muted-foreground mt-1">
                    Create a new product for your store
                    {planLimits.maxProductsPerStore < 999999 && (
                        <span className="ml-2 text-sm">
                            ({productCount}/{planLimits.maxProductsPerStore} products used)
                        </span>
                    )}
                </p>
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
                                value={formData.name}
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
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={5}
                                className={errors.description ? "border-destructive" : ""}
                            />
                            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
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
                                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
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
                                <p className="text-xs text-muted-foreground">
                                    Show original price for discounts
                                </p>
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
                                {(formData.images?.length || 0)}/{planLimits.maxImagesPerProduct}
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
                        {(formData.images?.length || 0) >= planLimits.maxImagesPerProduct && userPlan !== "enterprise" && (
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

                {/* Variants */}
                <Card>
                    <CardHeader>
                        <CardTitle>Variants</CardTitle>
                        <CardDescription>Add variants like size or color (optional)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* New Variant Input */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div className="space-y-2">
                                <Label>Option Name</Label>
                                <Input
                                    placeholder="e.g. Small, Red"
                                    value={newVariant.name}
                                    onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Price</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={newVariant.price || ""}
                                    onChange={(e) => setNewVariant({ ...newVariant, price: parseFloat(e.target.value) || 0 })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Stock</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={newVariant.stock || ""}
                                    onChange={(e) => setNewVariant({ ...newVariant, stock: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                            <Button type="button" onClick={handleAddVariant}>
                                <Plus className="w-4 h-4 mr-2" /> Add
                            </Button>
                        </div>

                        {/* Variants List */}
                        {formData.variants && formData.variants.length > 0 && (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Stock</TableHead>
                                        <TableHead className="w-[100px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {formData.variants.map((variant, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium">{variant.name}</TableCell>
                                            <TableCell>{variant.price}</TableCell>
                                            <TableCell>{variant.stock}</TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleRemoveVariant(index)}
                                                    className="text-destructive hover:text-destructive/90"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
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
                                    value={formData.sku}
                                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Stock Keeping Unit for inventory tracking
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="stock">Base Stock Quantity *</Label>
                                <Input
                                    id="stock"
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={formData.stock || ""}
                                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                                    className={errors.stock ? "border-destructive" : ""}
                                />
                                {errors.stock && <p className="text-sm text-destructive">{errors.stock}</p>}
                                <p className="text-xs text-muted-foreground">
                                    If variants are used, this acts as default stock.
                                </p>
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

                {/* Submit Buttons */}
                <div className="flex justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push(`/app/stores/${storeId}/products`)}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Create Product
                            </>
                        )}
                    </Button>
                </div>
            </form>

            {/* Upgrade Prompt Modal */}
            <UpgradePrompt
                open={showUpgradePrompt}
                onOpenChange={setShowUpgradePrompt}
                currentPlan={userPlan}
                limitType="products"
                currentCount={productCount}
                maxAllowed={planLimits.maxProductsPerStore}
            />
        </div>
    );
}
