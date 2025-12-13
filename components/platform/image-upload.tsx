"use client";

import { useState } from "react";
import { UploadButton, UploadDropzone } from "@/lib/uploadthing";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import Image from "next/image";

interface ImageUploadProps {
    value?: string | string[];
    onChange: (url: string | string[]) => void;
    endpoint: keyof OurFileRouter;
    multiple?: boolean;
    maxFiles?: number;
    className?: string;
}

export function ImageUpload({
    value,
    onChange,
    endpoint,
    multiple = false,
    maxFiles = 1,
    className,
}: ImageUploadProps) {
    const [uploading, setUploading] = useState(false);

    const images = Array.isArray(value) ? value : value ? [value] : [];

    const handleRemove = (url: string) => {
        if (multiple) {
            const filtered = images.filter((img) => img !== url);
            onChange(filtered);
        } else {
            onChange("");
        }
    };

    const handleUploadComplete = (res: any[]) => {
        const urls = res.map((file) => file.url);
        if (multiple) {
            onChange([...images, ...urls]);
        } else {
            onChange(urls[0]);
        }
        setUploading(false);
    };

    return (
        <div className={cn("space-y-4", className)}>
            {/* Preview uploaded images */}
            {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((url, index) => (
                        <div
                            key={url}
                            className="relative aspect-square rounded-lg border overflow-hidden group"
                        >
                            <Image
                                src={url}
                                alt={`Upload ${index + 1}`}
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleRemove(url)}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                            {multiple && (
                                <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                    {index + 1}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Upload button/dropzone */}
            {(multiple || images.length === 0) && images.length < maxFiles && (
                <div className="border-2 border-dashed rounded-lg p-8">
                    <UploadDropzone
                        endpoint={endpoint}
                        onClientUploadComplete={handleUploadComplete}
                        onUploadError={(error: Error) => {
                            console.error("Upload error:", error);
                            alert(`Upload failed: ${error.message}`);
                            setUploading(false);
                        }}
                        onUploadBegin={() => setUploading(true)}
                        appearance={{
                            button: "bg-primary text-primary-foreground hover:bg-primary/90",
                            container: "border-none",
                            allowedContent: "text-muted-foreground text-sm",
                        }}
                    />
                </div>
            )}

            {/* Info text */}
            <p className="text-xs text-muted-foreground">
                {multiple
                    ? `Upload up to ${maxFiles} images. Click or drag and drop.`
                    : "Upload a single image. Click or drag and drop."}
            </p>
        </div>
    );
}
