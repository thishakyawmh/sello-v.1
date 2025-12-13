"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Check, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { CreateStoreInput } from "@/types";
import { PlanType, getPlanLimits } from "@/lib/config/pricing";
import { canCreateStore, getPlanDisplayInfo } from "@/lib/plan-utils";
import { UpgradePrompt } from "@/components/upgrade-prompt";

const STEPS = [
    { id: 1, title: "Basic Information", description: "Tell us about your store" },
    { id: 2, title: "Store URL", description: "Choose your unique store address" },
    { id: 3, title: "Contact Details", description: "How customers can reach you" },
    { id: 4, title: "Review", description: "Review and create your store" },
];

export default function CreateStorePage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [slugChecking, setSlugChecking] = useState(false);
    const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);

    // Plan-related state
    const [userPlan, setUserPlan] = useState<PlanType>("free");
    const [storeCount, setStoreCount] = useState(0);
    const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

    const [formData, setFormData] = useState<CreateStoreInput>({
        name: "",
        description: "",
        slug: "",
        contactEmail: "",
        contactPhone: "",
        whatsappNumber: "",
        currency: "LKR",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    // Plan limits
    const planLimits = getPlanLimits(userPlan);
    const planInfo = getPlanDisplayInfo(userPlan);

    useEffect(() => {
        fetchPlanAndStores();
    }, []);

    const fetchPlanAndStores = async () => {
        try {
            const [planRes, storesRes] = await Promise.all([
                fetch("/api/user/plan"),
                fetch("/api/stores"),
            ]);

            const planData = await planRes.json();
            const storesData = await storesRes.json();

            if (planData.success && planData.plan) {
                setUserPlan(planData.plan.type || "free");
            }

            if (storesData.success) {
                setStoreCount(storesData.data?.length || 0);
            }

            // Check if user can create more stores
            const plan = planData.plan?.type || "free";
            const count = storesData.data?.length || 0;
            const check = canCreateStore(plan, count);

            if (!check.allowed) {
                setShowUpgradePrompt(true);
            }
        } catch (error) {
            console.error("Error fetching plan/stores:", error);
        } finally {
            setPageLoading(false);
        }
    };

    // Generate slug from store name
    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    };

    // Check slug availability
    const checkSlugAvailability = async (slug: string) => {
        if (!slug || slug.length < 3) {
            setSlugAvailable(null);
            return;
        }

        setSlugChecking(true);
        try {
            const response = await fetch(`/api/stores/check-slug?slug=${slug}`);
            const data = await response.json();
            setSlugAvailable(data.data?.available || false);
        } catch (error) {
            console.error("Error checking slug:", error);
        } finally {
            setSlugChecking(false);
        }
    };

    // Validate current step
    const validateStep = (step: number): boolean => {
        const newErrors: Record<string, string> = {};

        if (step === 1) {
            if (!formData.name.trim()) newErrors.name = "Store name is required";
            if (!formData.description.trim()) newErrors.description = "Description is required";
            if (formData.description.length > 500) newErrors.description = "Description must be less than 500 characters";
        }

        if (step === 2) {
            if (!formData.slug.trim()) newErrors.slug = "Store URL is required";
            if (formData.slug.length < 3) newErrors.slug = "Store URL must be at least 3 characters";
            if (!/^[a-z0-9-]+$/.test(formData.slug)) newErrors.slug = "Only lowercase letters, numbers, and hyphens allowed";
            if (slugAvailable === false) newErrors.slug = "This URL is already taken";
        }

        if (step === 3) {
            if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
                newErrors.contactEmail = "Invalid email address";
            }
            // For Free/Starter plans, WhatsApp number is important for ordering
            if ((userPlan === "free" || userPlan === "starter") && !formData.whatsappNumber) {
                newErrors.whatsappNumber = "WhatsApp number is required for receiving orders";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle next step
    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
        }
    };

    // Handle previous step
    const handlePrevious = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    // Handle form submission
    const handleSubmit = async () => {
        // Check store limit again before submit
        const check = canCreateStore(userPlan, storeCount);
        if (!check.allowed) {
            setShowUpgradePrompt(true);
            return;
        }

        if (!validateStep(currentStep)) return;

        setLoading(true);
        try {
            const response = await fetch("/api/stores", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Store created successfully!");
                router.push(`/app/stores/${data.data._id}`);
            } else {
                toast.error(data.error || "Failed to create store");
            }
        } catch (error) {
            console.error("Error creating store:", error);
            toast.error("An error occurred while creating your store");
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
        <div className="max-w-3xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold tracking-tight">Create New Store</h1>
                    <Badge className={planInfo.badgeColor}>{planInfo.name}</Badge>
                </div>
                <p className="text-muted-foreground mt-1">
                    Set up your online store in just a few steps
                    {planLimits.maxStores < 999999 && (
                        <span className="ml-2 text-sm">
                            ({storeCount}/{planLimits.maxStores} stores used)
                        </span>
                    )}
                </p>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-between">
                {STEPS.map((step, index) => (
                    <div key={step.id} className="flex items-center flex-1">
                        <div className="flex flex-col items-center flex-1">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${currentStep > step.id
                                    ? "bg-primary border-primary text-primary-foreground"
                                    : currentStep === step.id
                                        ? "border-primary text-primary"
                                        : "border-muted text-muted-foreground"
                                    }`}
                            >
                                {currentStep > step.id ? (
                                    <Check className="w-5 h-5" />
                                ) : (
                                    <span>{step.id}</span>
                                )}
                            </div>
                            <div className="text-center mt-2 hidden sm:block">
                                <p className="text-sm font-medium">{step.title}</p>
                                <p className="text-xs text-muted-foreground">{step.description}</p>
                            </div>
                        </div>
                        {index < STEPS.length - 1 && (
                            <div
                                className={`h-0.5 flex-1 mx-2 transition-colors ${currentStep > step.id ? "bg-primary" : "bg-muted"
                                    }`}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Form Content */}
            <Card>
                <CardHeader>
                    <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
                    <CardDescription>{STEPS[currentStep - 1].description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Step 1: Basic Information */}
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Store Name *</Label>
                                <Input
                                    id="name"
                                    placeholder="My Awesome Store"
                                    value={formData.name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, name: e.target.value });
                                        // Auto-generate slug if not manually edited
                                        if (!formData.slug || formData.slug === generateSlug(formData.name)) {
                                            const newSlug = generateSlug(e.target.value);
                                            setFormData({ ...formData, name: e.target.value, slug: newSlug });
                                            if (newSlug) checkSlugAvailability(newSlug);
                                        }
                                    }}
                                    className={errors.name ? "border-destructive" : ""}
                                />
                                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description *</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Tell customers what makes your store special..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                    className={errors.description ? "border-destructive" : ""}
                                />
                                <p className="text-xs text-muted-foreground">
                                    {formData.description.length}/500 characters
                                </p>
                                {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <select
                                    id="currency"
                                    value={formData.currency}
                                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                    <option value="LKR">LKR - Sri Lankan Rupee</option>
                                    <option value="USD">USD - US Dollar</option>
                                    <option value="EUR">EUR - Euro</option>
                                    <option value="GBP">GBP - British Pound</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Store URL */}
                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="slug">Store URL *</Label>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">sello.com/store/</span>
                                    <Input
                                        id="slug"
                                        placeholder="my-store"
                                        value={formData.slug}
                                        onChange={(e) => {
                                            const slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                                            setFormData({ ...formData, slug });
                                            checkSlugAvailability(slug);
                                        }}
                                        className={errors.slug ? "border-destructive" : ""}
                                    />
                                    {slugChecking && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {!slugChecking && slugAvailable === true && (
                                        <Check className="w-4 h-4 text-green-600" />
                                    )}
                                </div>
                                {errors.slug && <p className="text-sm text-destructive">{errors.slug}</p>}
                                {!errors.slug && slugAvailable === true && (
                                    <p className="text-sm text-green-600">This URL is available!</p>
                                )}
                                {!errors.slug && slugAvailable === false && (
                                    <p className="text-sm text-destructive">This URL is already taken</p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                    Choose a unique URL for your store. Only lowercase letters, numbers, and hyphens allowed.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Contact Details */}
                    {currentStep === 3 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="contactEmail">Contact Email</Label>
                                <Input
                                    id="contactEmail"
                                    type="email"
                                    placeholder="store@example.com"
                                    value={formData.contactEmail}
                                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                    className={errors.contactEmail ? "border-destructive" : ""}
                                />
                                {errors.contactEmail && <p className="text-sm text-destructive">{errors.contactEmail}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contactPhone">Contact Phone</Label>
                                <Input
                                    id="contactPhone"
                                    type="tel"
                                    placeholder="+94 77 123 4567"
                                    value={formData.contactPhone}
                                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Label htmlFor="whatsappNumber">
                                        WhatsApp Number {(userPlan === "free" || userPlan === "starter") && "*"}
                                    </Label>
                                    {(userPlan === "free" || userPlan === "starter") && (
                                        <Badge variant="outline" className="text-xs">Required for orders</Badge>
                                    )}
                                </div>
                                <Input
                                    id="whatsappNumber"
                                    type="tel"
                                    placeholder="+94 77 123 4567"
                                    value={formData.whatsappNumber}
                                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                                    className={errors.whatsappNumber ? "border-destructive" : ""}
                                />
                                {errors.whatsappNumber && <p className="text-sm text-destructive">{errors.whatsappNumber}</p>}
                                {(userPlan === "free" || userPlan === "starter") && (
                                    <div className="flex items-start gap-2 mt-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg text-blue-800 dark:text-blue-200">
                                        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                        <p className="text-sm">
                                            Customers will contact you via WhatsApp to place orders.
                                            Make sure to enter a valid WhatsApp number.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Review */}
                    {currentStep === 4 && (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-medium mb-2">Store Information</h3>
                                    <dl className="space-y-2">
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">Name:</dt>
                                            <dd className="font-medium">{formData.name}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">URL:</dt>
                                            <dd className="font-medium">sello.com/store/{formData.slug}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">Currency:</dt>
                                            <dd className="font-medium">{formData.currency}</dd>
                                        </div>
                                    </dl>
                                </div>

                                <div>
                                    <h3 className="font-medium mb-2">Description</h3>
                                    <p className="text-sm text-muted-foreground">{formData.description}</p>
                                </div>

                                {(formData.contactEmail || formData.contactPhone || formData.whatsappNumber) && (
                                    <div>
                                        <h3 className="font-medium mb-2">Contact Information</h3>
                                        <dl className="space-y-2">
                                            {formData.contactEmail && (
                                                <div className="flex justify-between">
                                                    <dt className="text-muted-foreground">Email:</dt>
                                                    <dd className="font-medium">{formData.contactEmail}</dd>
                                                </div>
                                            )}
                                            {formData.contactPhone && (
                                                <div className="flex justify-between">
                                                    <dt className="text-muted-foreground">Phone:</dt>
                                                    <dd className="font-medium">{formData.contactPhone}</dd>
                                                </div>
                                            )}
                                            {formData.whatsappNumber && (
                                                <div className="flex justify-between">
                                                    <dt className="text-muted-foreground">WhatsApp:</dt>
                                                    <dd className="font-medium">{formData.whatsappNumber}</dd>
                                                </div>
                                            )}
                                        </dl>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between pt-6 border-t">
                        <Button
                            variant="outline"
                            onClick={handlePrevious}
                            disabled={currentStep === 1 || loading}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Previous
                        </Button>

                        {currentStep < STEPS.length ? (
                            <Button onClick={handleNext} disabled={loading}>
                                Next
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Check className="w-4 h-4 mr-2" />
                                        Create Store
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Upgrade Prompt Modal */}
            <UpgradePrompt
                open={showUpgradePrompt}
                onOpenChange={setShowUpgradePrompt}
                currentPlan={userPlan}
                limitType="stores"
                currentCount={storeCount}
                maxAllowed={planLimits.maxStores}
            />
        </div>
    );
}
