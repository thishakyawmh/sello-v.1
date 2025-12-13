"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Save, RefreshCw } from "lucide-react";

export default function AdminSettingsPage() {
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        siteName: "Sello",
        siteDescription: "Light Up Your Online Store",
        contactEmail: "admin@sello.com",
        supportEmail: "support@sello.com",
        maintenanceMode: false,
        allowNewRegistrations: true,
        requireEmailVerification: false,
        defaultCurrency: "LKR",
        platformFeePercentage: 0,
        minStoreNameLength: 3,
        maxStoreNameLength: 50,
        allowCustomDomains: false,
        maxProductsPerStore: 1000,
        maxImagesPerProduct: 5
    });

    const handleSave = async () => {
        try {
            setSaving(true);
            // TODO: Implement API call to save settings
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
            toast.success("Settings saved successfully");
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Platform Settings</h1>
                <p className="text-muted-foreground">Configure platform-wide settings</p>
            </div>

            {/* General Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>Basic platform configuration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="siteName">Site Name</Label>
                            <Input
                                id="siteName"
                                value={settings.siteName}
                                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="defaultCurrency">Default Currency</Label>
                            <Input
                                id="defaultCurrency"
                                value={settings.defaultCurrency}
                                onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="siteDescription">Site Description</Label>
                        <Input
                            id="siteDescription"
                            value={settings.siteDescription}
                            onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                        />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="contactEmail">Contact Email</Label>
                            <Input
                                id="contactEmail"
                                type="email"
                                value={settings.contactEmail}
                                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="supportEmail">Support Email</Label>
                            <Input
                                id="supportEmail"
                                type="email"
                                value={settings.supportEmail}
                                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Platform Features */}
            <Card>
                <CardHeader>
                    <CardTitle>Platform Features</CardTitle>
                    <CardDescription>Enable or disable platform features</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Maintenance Mode</Label>
                            <p className="text-sm text-muted-foreground">
                                Disable public access to the platform
                            </p>
                        </div>
                        <Switch
                            checked={settings.maintenanceMode}
                            onCheckedChange={(checked) =>
                                setSettings({ ...settings, maintenanceMode: checked })
                            }
                        />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Allow New Registrations</Label>
                            <p className="text-sm text-muted-foreground">
                                Allow new users to sign up
                            </p>
                        </div>
                        <Switch
                            checked={settings.allowNewRegistrations}
                            onCheckedChange={(checked) =>
                                setSettings({ ...settings, allowNewRegistrations: checked })
                            }
                        />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Require Email Verification</Label>
                            <p className="text-sm text-muted-foreground">
                                Users must verify email before accessing platform
                            </p>
                        </div>
                        <Switch
                            checked={settings.requireEmailVerification}
                            onCheckedChange={(checked) =>
                                setSettings({ ...settings, requireEmailVerification: checked })
                            }
                        />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Allow Custom Domains</Label>
                            <p className="text-sm text-muted-foreground">
                                Sellers can use custom domains for their stores
                            </p>
                        </div>
                        <Switch
                            checked={settings.allowCustomDomains}
                            onCheckedChange={(checked) =>
                                setSettings({ ...settings, allowCustomDomains: checked })
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Store Limits */}
            <Card>
                <CardHeader>
                    <CardTitle>Store Limits</CardTitle>
                    <CardDescription>Configure maximum allowed values</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="minStoreNameLength">Min Store Name Length</Label>
                            <Input
                                id="minStoreNameLength"
                                type="number"
                                value={settings.minStoreNameLength}
                                onChange={(e) => setSettings({
                                    ...settings,
                                    minStoreNameLength: parseInt(e.target.value)
                                })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="maxStoreNameLength">Max Store Name Length</Label>
                            <Input
                                id="maxStoreNameLength"
                                type="number"
                                value={settings.maxStoreNameLength}
                                onChange={(e) => setSettings({
                                    ...settings,
                                    maxStoreNameLength: parseInt(e.target.value)
                                })}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="maxProductsPerStore">Max Products Per Store</Label>
                            <Input
                                id="maxProductsPerStore"
                                type="number"
                                value={settings.maxProductsPerStore}
                                onChange={(e) => setSettings({
                                    ...settings,
                                    maxProductsPerStore: parseInt(e.target.value)
                                })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="maxImagesPerProduct">Max Images Per Product</Label>
                            <Input
                                id="maxImagesPerProduct"
                                type="number"
                                value={settings.maxImagesPerProduct}
                                onChange={(e) => setSettings({
                                    ...settings,
                                    maxImagesPerProduct: parseInt(e.target.value)
                                })}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Monetization */}
            <Card>
                <CardHeader>
                    <CardTitle>Monetization</CardTitle>
                    <CardDescription>Platform revenue settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="platformFeePercentage">Platform Fee (%)</Label>
                        <Input
                            id="platformFeePercentage"
                            type="number"
                            step="0.1"
                            value={settings.platformFeePercentage}
                            onChange={(e) => setSettings({
                                ...settings,
                                platformFeePercentage: parseFloat(e.target.value)
                            })}
                        />
                        <p className="text-sm text-muted-foreground">
                            Percentage fee charged on each transaction (0 = free)
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => window.location.reload()}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? "Saving..." : "Save Changes"}
                </Button>
            </div>
        </div>
    );
}
