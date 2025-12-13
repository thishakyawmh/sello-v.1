"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface StoreSettings {
    name: string;
    description: string;
    slug: string;
    logo?: string;
    banner?: string;
    contactEmail?: string;
    contactPhone?: string;
    whatsappNumber?: string;
    primaryColor?: string;
    secondaryColor?: string;
    isActive: boolean;
    currency: string;
    facebook?: string;
    instagram?: string;
    twitter?: string;
    metaTitle?: string;
    metaDescription?: string;
}

export default function StoreSettingsPage() {
    const router = useRouter();
    const params = useParams();
    const storeId = params.storeId as string;

    const [settings, setSettings] = useState<StoreSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const fetchStore = useCallback(async () => {
        try {
            const response = await fetch(`/api/stores/${storeId}`);
            const data = await response.json();

            if (data.success) {
                setSettings({
                    name: data.data.name || "",
                    description: data.data.description || "",
                    slug: data.data.slug || "",
                    logo: data.data.logo || "",
                    banner: data.data.banner || "",
                    contactEmail: data.data.contactEmail || "",
                    contactPhone: data.data.contactPhone || "",
                    whatsappNumber: data.data.whatsappNumber || "",
                    primaryColor: data.data.primaryColor || "#000000",
                    secondaryColor: data.data.secondaryColor || "#ffffff",
                    isActive: data.data.isActive ?? true,
                    currency: data.data.currency || "LKR",
                    facebook: data.data.facebook || "",
                    instagram: data.data.instagram || "",
                    twitter: data.data.twitter || "",
                    metaTitle: data.data.metaTitle || "",
                    metaDescription: data.data.metaDescription || "",
                });
            } else {
                toast.error("Failed to load store settings");
                router.push("/app/stores");
            }
        } catch (error) {
            console.error("Error fetching store:", error);
            toast.error("Failed to load store settings");
            router.push("/app/stores");
        } finally {
            setLoading(false);
        }
    }, [storeId, router]);

    useEffect(() => {
        if (storeId) {
            fetchStore();
        }
    }, [storeId, fetchStore]);

    const handleSave = async () => {
        if (!settings) return;

        setSaving(true);
        try {
            const response = await fetch(`/api/stores/${storeId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Store settings saved successfully");
            } else {
                toast.error(data.error || "Failed to save settings");
            }
        } catch (error) {
            console.error("Error saving settings:", error);
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            const response = await fetch(`/api/stores/${storeId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Store deleted successfully");
                router.push("/app/stores");
            } else {
                toast.error(data.error || "Failed to delete store");
            }
        } catch (error) {
            console.error("Error deleting store:", error);
            toast.error("Failed to delete store");
        } finally {
            setDeleting(false);
        }
    };

    const updateSetting = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
        setSettings((prev) => (prev ? { ...prev, [key]: value } : null));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!settings) {
        return null;
    }

    return (
        <div className="space-y-6">
            <div>
                <Button variant="ghost" onClick={() => router.push(`/app/stores/${storeId}`)} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Store
                </Button>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Store Settings</h1>
                        <p className="text-muted-foreground mt-1">Manage your store configuration and preferences</p>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4 mr-2" />
                            )}
                            Save Changes
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Basic Information</CardTitle>
                        <CardDescription>Core details about your store</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Store Name</Label>
                            <Input
                                id="name"
                                value={settings.name}
                                onChange={(e) => updateSetting("name", e.target.value)}
                                placeholder="My Amazing Store"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={settings.description}
                                onChange={(e) => updateSetting("description", e.target.value)}
                                placeholder="Tell customers about your store..."
                                rows={3}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Store URL</Label>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">sello.online/store/</span>
                                <Input
                                    id="slug"
                                    value={settings.slug}
                                    onChange={(e) => updateSetting("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                                    placeholder="my-store"
                                    className="flex-1"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="currency">Currency</Label>
                            <Select value={settings.currency} onValueChange={(value) => updateSetting("currency", value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="LKR">LKR - Sri Lankan Rupee</SelectItem>
                                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Store Status</Label>
                                <p className="text-sm text-muted-foreground">
                                    {settings.isActive ? "Your store is visible to customers" : "Your store is hidden"}
                                </p>
                            </div>
                            <Switch
                                checked={settings.isActive}
                                onCheckedChange={(checked) => updateSetting("isActive", checked)}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Contact Information</CardTitle>
                        <CardDescription>How customers can reach you</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="contactEmail">Contact Email</Label>
                            <Input
                                id="contactEmail"
                                type="email"
                                value={settings.contactEmail}
                                onChange={(e) => updateSetting("contactEmail", e.target.value)}
                                placeholder="contact@example.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contactPhone">Contact Phone</Label>
                            <Input
                                id="contactPhone"
                                value={settings.contactPhone}
                                onChange={(e) => updateSetting("contactPhone", e.target.value)}
                                placeholder="+94 77 123 4567"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
                            <Input
                                id="whatsappNumber"
                                value={settings.whatsappNumber}
                                onChange={(e) => updateSetting("whatsappNumber", e.target.value)}
                                placeholder="+94771234567"
                            />
                            <p className="text-xs text-muted-foreground">Used for WhatsApp ordering on Free & Starter plans</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Branding</CardTitle>
                        <CardDescription>Customize your store appearance</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="logo">Logo URL</Label>
                            <Input
                                id="logo"
                                value={settings.logo}
                                onChange={(e) => updateSetting("logo", e.target.value)}
                                placeholder="https://example.com/logo.png"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="banner">Banner URL</Label>
                            <Input
                                id="banner"
                                value={settings.banner}
                                onChange={(e) => updateSetting("banner", e.target.value)}
                                placeholder="https://example.com/banner.png"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="primaryColor">Primary Color</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="primaryColor"
                                        type="color"
                                        value={settings.primaryColor}
                                        onChange={(e) => updateSetting("primaryColor", e.target.value)}
                                        className="w-12 h-10 p-1"
                                    />
                                    <Input
                                        value={settings.primaryColor}
                                        onChange={(e) => updateSetting("primaryColor", e.target.value)}
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="secondaryColor">Secondary Color</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="secondaryColor"
                                        type="color"
                                        value={settings.secondaryColor}
                                        onChange={(e) => updateSetting("secondaryColor", e.target.value)}
                                        className="w-12 h-10 p-1"
                                    />
                                    <Input
                                        value={settings.secondaryColor}
                                        onChange={(e) => updateSetting("secondaryColor", e.target.value)}
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Social Media</CardTitle>
                        <CardDescription>Link your social profiles</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="facebook">Facebook</Label>
                            <Input
                                id="facebook"
                                value={settings.facebook}
                                onChange={(e) => updateSetting("facebook", e.target.value)}
                                placeholder="https://facebook.com/yourpage"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="instagram">Instagram</Label>
                            <Input
                                id="instagram"
                                value={settings.instagram}
                                onChange={(e) => updateSetting("instagram", e.target.value)}
                                placeholder="https://instagram.com/yourhandle"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="twitter">Twitter / X</Label>
                            <Input
                                id="twitter"
                                value={settings.twitter}
                                onChange={(e) => updateSetting("twitter", e.target.value)}
                                placeholder="https://x.com/yourhandle"
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>SEO Settings</CardTitle>
                        <CardDescription>Optimize your store for search engines</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="metaTitle">Meta Title</Label>
                            <Input
                                id="metaTitle"
                                value={settings.metaTitle}
                                onChange={(e) => updateSetting("metaTitle", e.target.value)}
                                placeholder="My Store - Best Products Online"
                            />
                            <p className="text-xs text-muted-foreground">Appears in browser tabs and search results (max 60 characters)</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="metaDescription">Meta Description</Label>
                            <Textarea
                                id="metaDescription"
                                value={settings.metaDescription}
                                onChange={(e) => updateSetting("metaDescription", e.target.value)}
                                placeholder="Describe your store for search engines..."
                                rows={2}
                            />
                            <p className="text-xs text-muted-foreground">Appears in search results (max 160 characters)</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-destructive/50">
                <CardHeader>
                    <CardTitle className="text-destructive">Danger Zone</CardTitle>
                    <CardDescription>Irreversible actions for your store</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Delete Store</p>
                            <p className="text-sm text-muted-foreground">
                                Permanently delete this store and all its products. This action cannot be undone.
                            </p>
                        </div>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" disabled={deleting}>
                                    {deleting ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                        <Trash2 className="w-4 h-4 mr-2" />
                                    )}
                                    Delete Store
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently delete your store "{settings.name}" and all its products.
                                        This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                        Delete Store
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
