import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";

export const POST = async (req: NextRequest) => {
    try {
        const { userId } = await auth();
        if (!userId) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { role } = await req.json();

        if (!role || !['seller', 'customer'].includes(role)) {
            return Response.json({ error: "Invalid role" }, { status: 400 });
        }

        await connectDB();

        let user = await User.findOne({ id: userId });

        if (!user) {
            const client = await clerkClient();
            const clerkUser = await client.users.getUser(userId);

            user = await User.create({
                id: userId,
                emailAddress: clerkUser.emailAddresses.map(e => e.emailAddress),
                firstName: clerkUser.firstName,
                lastName: clerkUser.lastName,
                picture: clerkUser.imageUrl,
                role: role,
                plan: { type: 'free', name: 'Free' }
            });
        } else {
            user.role = role;
            await user.save();
        }

        const client = await clerkClient();
        await client.users.updateUser(userId, {
            publicMetadata: { role: role }
        });

        return Response.json({ success: true, user });

    } catch (error) {
        console.error("Onboarding error:", error);
        return Response.json({ error: "Internal Server Error" }, { status: 500 });
    }
};
