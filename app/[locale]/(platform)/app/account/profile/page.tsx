"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    User,
    MapPin,
    Phone,
    Mail,
    Save,
    Loader2,
    Home,
    Building,
    Globe,
    Store
} from "lucide-react";

interface CustomerProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: {
        street: string;
        apartment: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
    };
}

export default function CustomerProfilePage() {
    const { user, isLoaded } = useUser();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState<CustomerProfile>({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: {
            street: "",
            apartment: "",
            city: "",
            state: "",
            postalCode: "",
            country: "Sri Lanka"
        }
    });

    // Determine user role
    const userRole = user?.publicMetadata?.role as string;
    const isSeller = userRole === "seller";

    useEffect(() => {
        if (isLoaded && user) {
            // Pre-fill from Clerk user data
            setProfile(prev => ({
                ...prev,
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                email: user.primaryEmailAddress?.emailAddress || "",
                phone: (user.publicMetadata?.phone as string) || "",
                address: {
                    ...prev.address,
                    ...(user.publicMetadata?.address as any || {})
                }
            }));
        }
    }, [isLoaded, user]);

    const handleChange = (field: string, value: string) => {
        if (field.startsWith("address.")) {
            const addressField = field.replace("address.", "");
            setProfile(prev => ({
                ...prev,
                address: {
                    ...prev.address,
                    [addressField]: value
                }
            }));
        } else {
            setProfile(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Save to Clerk user metadata
            await user?.update({
                firstName: profile.firstName,
                lastName: profile.lastName,
            });

            // Save additional data to public metadata (only address for customers)
            const unsafeMetadata: any = { phone: profile.phone };
            if (!isSeller) {
                unsafeMetadata.address = profile.address;
            }

            await user?.update({ unsafeMetadata });

            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Error saving profile:", error);
            toast.error("Failed to save profile");
        } finally {
            setSaving(false);
        }
    };

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
                <p className="text-muted-foreground">
                    {isSeller
                        ? "Manage your personal information"
                        : "Manage your personal information and delivery address"}
                </p>
            </div>

            {/* Profile Picture & Basic Info */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Personal Information
                    </CardTitle>
                    <CardDescription>
                        Update your personal details
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                        {user?.imageUrl ? (
                            <img
                                src={user.imageUrl}
                                alt="Profile"
                                className="w-20 h-20 rounded-full object-cover border-4 border-primary/20"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="w-10 h-10 text-primary" />
                            </div>
                        )}
                        <div>
                            <p className="font-semibold text-lg">{profile.firstName} {profile.lastName}</p>
                            <Badge variant={isSeller ? "default" : "secondary"} className="flex items-center gap-1 w-fit">
                                {isSeller ? <Store className="w-3 h-3" /> : null}
                                {isSeller ? "Seller Account" : "Customer Account"}
                            </Badge>
                        </div>
                    </div>

                    <Separator />

                    {/* Name Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                                id="firstName"
                                value={profile.firstName}
                                onChange={(e) => handleChange("firstName", e.target.value)}
                                placeholder="Enter your first name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                                id="lastName"
                                value={profile.lastName}
                                onChange={(e) => handleChange("lastName", e.target.value)}
                                placeholder="Enter your last name"
                            />
                        </div>
                    </div>

                    {/* Contact Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                Email Address
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={profile.email}
                                disabled
                                className="bg-muted"
                            />
                            <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone" className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                Phone Number
                            </Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={profile.phone}
                                onChange={(e) => handleChange("phone", e.target.value)}
                                placeholder="+94 77 123 4567"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Delivery Address - Only shown for customers (not sellers) */}
            {!isSeller && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            Delivery Address
                        </CardTitle>
                        <CardDescription>
                            Your default delivery address for orders
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Street Address */}
                        <div className="space-y-2">
                            <Label htmlFor="street" className="flex items-center gap-2">
                                <Home className="w-4 h-4" />
                                Street Address
                            </Label>
                            <Input
                                id="street"
                                value={profile.address.street}
                                onChange={(e) => handleChange("address.street", e.target.value)}
                                placeholder="123 Main Street"
                            />
                        </div>

                        {/* Apartment/Suite */}
                        <div className="space-y-2">
                            <Label htmlFor="apartment" className="flex items-center gap-2">
                                <Building className="w-4 h-4" />
                                Apartment, Suite, etc. (Optional)
                            </Label>
                            <Input
                                id="apartment"
                                value={profile.address.apartment}
                                onChange={(e) => handleChange("address.apartment", e.target.value)}
                                placeholder="Apt 4B"
                            />
                        </div>

                        {/* City & State */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={profile.address.city}
                                    onChange={(e) => handleChange("address.city", e.target.value)}
                                    placeholder="Colombo"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">State / Province</Label>
                                <Input
                                    id="state"
                                    value={profile.address.state}
                                    onChange={(e) => handleChange("address.state", e.target.value)}
                                    placeholder="Western Province"
                                />
                            </div>
                        </div>

                        {/* Postal Code & Country */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="postalCode">Postal Code</Label>
                                <Input
                                    id="postalCode"
                                    value={profile.address.postalCode}
                                    onChange={(e) => handleChange("address.postalCode", e.target.value)}
                                    placeholder="10100"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="country" className="flex items-center gap-2">
                                    <Globe className="w-4 h-4" />
                                    Country
                                </Label>
                                <Input
                                    id="country"
                                    value={profile.address.country}
                                    onChange={(e) => handleChange("address.country", e.target.value)}
                                    placeholder="Sri Lanka"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Save Button */}
            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={saving} size="lg">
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
        </div>
    );
}
