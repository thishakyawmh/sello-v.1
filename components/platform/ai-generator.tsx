"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

interface AIGeneratorProps {
    type: "product_description" | "marketing_caption" | "pricing_suggestion" | "email_response";
    context?: any;
    onGenerate?: (content: string) => void;
    trigger?: React.ReactNode;
}

export function AIGenerator({ type, context = {}, onGenerate, trigger }: AIGeneratorProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [generatedContent, setGeneratedContent] = useState("");
    const [promptData, setPromptData] = useState(context);

    const getTitle = () => {
        switch (type) {
            case "product_description": return "Generate Product Description";
            case "marketing_caption": return "Generate Social Media Caption";
            case "pricing_suggestion": return "Get Pricing Suggestion";
            case "email_response": return "Draft Email Response";
            default: return "AI Assistant";
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/ai/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type,
                    context: { ...context, ...promptData },
                }),
            });

            const data = await response.json();

            if (data.success) {
                setGeneratedContent(data.data.content);
                toast.success("Content generated successfully!");
            } else {
                toast.error(data.error || "Failed to generate content");
            }
        } catch (error) {
            console.error("Generation error:", error);
            toast.error("An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleUseContent = () => {
        if (onGenerate) {
            onGenerate(generatedContent);
            setOpen(false);
        } else {
            navigator.clipboard.writeText(generatedContent);
            toast.success("Copied to clipboard");
            setOpen(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="outline" size="sm" className="gap-2">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        AI Generate
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-500" />
                        {getTitle()}
                    </DialogTitle>
                    <DialogDescription>
                        Use AI to create professional content in seconds.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Dynamic Inputs based on type */}
                    {type === "product_description" && (
                        <>
                            <div className="space-y-2">
                                <Label>Product Name</Label>
                                <Input
                                    value={promptData.name || ""}
                                    onChange={(e) => setPromptData({ ...promptData, name: e.target.value })}
                                    placeholder="e.g., Premium Leather Wallet"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Keywords / Features</Label>
                                <Input
                                    value={promptData.keywords || ""}
                                    onChange={(e) => setPromptData({ ...promptData, keywords: e.target.value })}
                                    placeholder="e.g., handmade, durable, 5 card slots"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Tone</Label>
                                <Input
                                    value={promptData.tone || ""}
                                    onChange={(e) => setPromptData({ ...promptData, tone: e.target.value })}
                                    placeholder="e.g., Luxury, Casual, Professional"
                                />
                            </div>
                        </>
                    )}

                    {type === "marketing_caption" && (
                        <>
                            <div className="space-y-2">
                                <Label>Product Name</Label>
                                <Input
                                    value={promptData.name || ""}
                                    onChange={(e) => setPromptData({ ...promptData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Key Message / Goal</Label>
                                <Input
                                    value={promptData.description || ""}
                                    onChange={(e) => setPromptData({ ...promptData, description: e.target.value })}
                                    placeholder="e.g., Summer sale, New arrival"
                                />
                            </div>
                        </>
                    )}

                    {/* Result Area */}
                    {generatedContent && (
                        <div className="space-y-2">
                            <Label>Generated Content</Label>
                            <Textarea
                                value={generatedContent}
                                onChange={(e) => setGeneratedContent(e.target.value)}
                                rows={6}
                                className="bg-muted/50"
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="flex gap-2 sm:justify-between">
                    <Button
                        variant="ghost"
                        onClick={() => setOpen(false)}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <div className="flex gap-2">
                        {!generatedContent ? (
                            <Button onClick={handleGenerate} disabled={loading} className="bg-purple-600 hover:bg-purple-700">
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Generate
                                    </>
                                )}
                            </Button>
                        ) : (
                            <>
                                <Button variant="outline" onClick={handleGenerate} disabled={loading}>
                                    Regenerate
                                </Button>
                                <Button onClick={handleUseContent}>
                                    <Check className="w-4 h-4 mr-2" />
                                    Use Content
                                </Button>
                            </>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
