export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number;

    // Images
    images: string[];

    // Variants
    variants?: ProductVariant[];

    // Inventory
    sku?: string;
    stock: number;
    trackInventory: boolean;

    // Categorization
    category?: string;
    tags?: string[];

    // Store reference
    storeId: string;

    // Status
    isActive: boolean;
    isFeatured: boolean;

    // SEO
    metaTitle?: string;
    metaDescription?: string;

    // Stats
    viewCount: number;
    orderCount: number;

    createdAt: Date;
    updatedAt: Date;
}

export interface CreateProductInput {
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    images?: string[];
    sku?: string;
    stock: number;
    trackInventory?: boolean;
    category?: string;
    tags?: string[];
    isActive?: boolean;
    isFeatured?: boolean;
    variants?: ProductVariant[];
    metaTitle?: string;
    metaDescription?: string;
}

export interface UpdateProductInput extends Partial<CreateProductInput> { }

export interface ProductWithCategory extends Product {
    categoryName?: string;
    categorySlug?: string;
}

export interface ProductFilters {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    isActive?: boolean;
    isFeatured?: boolean;
    search?: string;
}

export interface ProductVariant {
    name: string; // e.g., "Small", "Red"
    price: number;
    stock: number;
    sku?: string;
}
