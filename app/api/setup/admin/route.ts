import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/user";

export async function GET() {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) {
            return NextResponse.json({ error: "Unauthorized. Please sign in first." }, { status: 401 });
        }

        await connectDB();

        // Find and update the user
        // We update both isAdmin and role just to be safe based on the admin-utils check
        const updatedUser = await User.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    isAdmin: true,
                    role: 'admin',
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.emailAddresses[0]?.emailAddress
                }
            },
            { new: true, upsert: true } // Upsert ensures the user exists if not already in DB
        );

        return NextResponse.json({
            success: true,
            message: "User promoted to Admin successfully",
            user: {
                id: updatedUser.id,
                role: updatedUser.role,
                isAdmin: updatedUser.isAdmin,
                email: updatedUser.email
            }
        });

    } catch (error) {
        console.error("Admin setup error:", error);
        return NextResponse.json({ error: "Internal Server Error", details: String(error) }, { status: 500 });
    }
}
