export interface Store {
    _id: string;
    name: string;
    description: string;
    slug: string;
    logo?: string;
    banner?: string;

    // Seller information
    sellerId: string;
    sellerEmail: string;

    // Contact details
    contactEmail?: string;
    contactPhone?: string;
    whatsappNumber?: string;

    // Branding
    primaryColor?: string;
    secondaryColor?: string;

    // Settings
    isActive: boolean;
    currency: string;

    // Social links
    facebook?: string;
    instagram?: string;
    twitter?: string;

    // SEO
    metaTitle?: string;
    metaDescription?: string;

    createdAt: Date;
    updatedAt: Date;
}

export interface CreateStoreInput {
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
    currency?: string;
    facebook?: string;
    instagram?: string;
    twitter?: string;
}

export interface UpdateStoreInput extends Partial<CreateStoreInput> {
    isActive?: boolean;
    metaTitle?: string;
    metaDescription?: string;
}

export interface StoreWithStats extends Store {
    productCount: number;
    orderCount: number;
    totalRevenue: number;
}
