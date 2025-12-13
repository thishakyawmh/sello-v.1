import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@clerk/nextjs/server";

const f = createUploadthing();

// FileRouter for your app
export const ourFileRouter = {
    // Store logo uploader
    storeLogo: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(async () => {
            const { userId } = await auth();
            if (!userId) throw new Error("Unauthorized");
            return { userId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Store logo uploaded by:", metadata.userId);
            console.log("File URL:", file.url);
            return { url: file.url };
        }),

    // Store banner uploader
    storeBanner: f({ image: { maxFileSize: "8MB", maxFileCount: 1 } })
        .middleware(async () => {
            const { userId } = await auth();
            if (!userId) throw new Error("Unauthorized");
            return { userId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Store banner uploaded by:", metadata.userId);
            console.log("File URL:", file.url);
            return { url: file.url };
        }),

    // Product images uploader
    productImages: f({ image: { maxFileSize: "4MB", maxFileCount: 5 } })
        .middleware(async () => {
            const { userId } = await auth();
            if (!userId) throw new Error("Unauthorized");
            return { userId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Product image uploaded by:", metadata.userId);
            console.log("File URL:", file.url);
            return { url: file.url };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
