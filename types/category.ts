export interface Category {
    _id: string;
    name: string;
    description?: string;
    slug: string;

    // Store reference
    storeId: string;

    // Display
    image?: string;
    icon?: string;
    color?: string;

    // Ordering
    order: number;

    // Status
    isActive: boolean;

    // Stats
    productCount: number;

    createdAt: Date;
    updatedAt: Date;
}

export interface CreateCategoryInput {
    name: string;
    description?: string;
    slug: string;
    image?: string;
    icon?: string;
    color?: string;
    order?: number;
    isActive?: boolean;
}

export interface UpdateCategoryInput extends Partial<CreateCategoryInput> { }
