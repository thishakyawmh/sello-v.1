import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import User from "@/models/user";
import { connectDB } from "@/lib/db";

/**
 * Check if the current user is an admin
 * @returns Promise<boolean>
 */
export async function isAdmin(): Promise<boolean> {
    try {
        const { userId } = await auth();
        if (!userId) return false;

        await connectDB();
        const user = await User.findOne({ id: userId });

        return user?.isAdmin === true || user?.role === 'admin';
    } catch (error) {
        console.error("Error checking admin status:", error);
        return false;
    }
}

/**
 * Require admin access - redirects if not admin
 * Use in server components and route handlers
 */
export async function requireAdmin() {
    const admin = await isAdmin();

    if (!admin) {
        redirect("/en/app");
    }
}

/**
 * Get current user with admin status
 */
export async function getCurrentUserWithRole() {
    try {
        const { userId } = await auth();
        if (!userId) return null;

        await connectDB();
        const user = await User.findOne({ id: userId });

        return {
            ...user?.toObject(),
            isAdmin: user?.isAdmin === true || user?.role === 'admin'
        };
    } catch (error) {
        console.error("Error getting current user:", error);
        return null;
    }
}

/**
 * Check if user has permission for an action
 */
export async function hasPermission(permission: string): Promise<boolean> {
    const admin = await isAdmin();

    // Admins have all permissions
    if (admin) return true;

    // Add more granular permissions here as needed
    return false;
}
