import { NextRequest, NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { requireAdmin } from "@/lib/admin-utils";

/**
 * POST /api/admin/sync-users
 * Syncs all Clerk users to MongoDB
 * Only accessible by admins
 */
export async function POST(req: NextRequest) {
    try {
        // Require admin access
        await requireAdmin();

        await connectDB();

        // Get all Clerk users
        const client = await clerkClient();
        const clerkUsers = await client.users.getUserList({ limit: 100 });

        const syncResults = {
            created: 0,
            updated: 0,
            skipped: 0,
            errors: 0,
            details: [] as any[]
        };

        for (const clerkUser of clerkUsers.data) {
            try {
                const existingUser = await User.findOne({ id: clerkUser.id });

                const role = (clerkUser.publicMetadata?.role as string) || 'seller';
                const isAdmin = role === 'admin' || clerkUser.publicMetadata?.isAdmin === true;

                // Determine plan - admins don't get a plan
                const plan = isAdmin ? undefined : { type: 'free', name: 'Free' };

                if (!existingUser) {
                    // Create user in MongoDB
                    await User.create({
                        id: clerkUser.id,
                        emailAddress: clerkUser.emailAddresses.map(e => e.emailAddress),
                        firstName: clerkUser.firstName,
                        lastName: clerkUser.lastName,
                        picture: clerkUser.imageUrl,
                        role: role,
                        isAdmin: isAdmin,
                        ...(plan && { plan })
                    });
                    syncResults.created++;
                    syncResults.details.push({
                        action: 'created',
                        email: clerkUser.emailAddresses[0]?.emailAddress,
                        role: role
                    });
                } else {
                    // Update existing user
                    await User.findOneAndUpdate(
                        { id: clerkUser.id },
                        {
                            emailAddress: clerkUser.emailAddresses.map(e => e.emailAddress),
                            firstName: clerkUser.firstName,
                            lastName: clerkUser.lastName,
                            picture: clerkUser.imageUrl,
                            // Only update role if it changed
                            ...(existingUser.role !== role && { role }),
                            ...(existingUser.isAdmin !== isAdmin && { isAdmin })
                        }
                    );
                    syncResults.updated++;
                    syncResults.details.push({
                        action: 'updated',
                        email: clerkUser.emailAddresses[0]?.emailAddress,
                        role: role
                    });
                }
            } catch (error: any) {
                syncResults.errors++;
                syncResults.details.push({
                    action: 'error',
                    email: clerkUser.emailAddresses[0]?.emailAddress,
                    error: error.message
                });
            }
        }

        return NextResponse.json({
            success: true,
            clerkUsersCount: clerkUsers.data.length,
            syncResults
        });

    } catch (error: any) {
        console.error("Error syncing users:", error);
        return NextResponse.json({
            success: false,
            error: error.message
        }, { status: 500 });
    }
}
