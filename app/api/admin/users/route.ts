import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-utils";
import connectDB from "@/lib/db";
import User from "@/models/user";

export async function GET(request: NextRequest) {
    try {
        // Check admin access
        const admin = await isAdmin();
        if (!admin) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
        }

        await connectDB();

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '100');
        const role = searchParams.get('role');
        const plan = searchParams.get('plan');
        const search = searchParams.get('search');

        // Build query
        let query: any = {};

        if (role && role !== 'all') {
            query.role = role;
        }

        if (plan && plan !== 'all') {
            query['plan.type'] = plan;
        }

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { emailAddress: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const [users, total, stats] = await Promise.all([
            User.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(query),
            // Get stats
            User.aggregate([
                {
                    $group: {
                        _id: null,
                        totalUsers: { $sum: 1 },
                        // Sellers: role is 'seller' and NOT admin
                        sellers: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$role", "seller"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        // Customers: role is 'customer' and NOT admin
                        customers: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$role", "customer"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        // Admins: isAdmin true OR role is 'admin'
                        admins: {
                            $sum: {
                                $cond: [
                                    {
                                        $or: [
                                            { $eq: ["$role", "admin"] },
                                            { $eq: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        // Plan counts - only for non-admin users (sellers)
                        freePlan: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $or: [{ $eq: ["$plan.type", "free"] }, { $eq: ["$plan.type", null] }] },
                                            { $eq: ["$role", "seller"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        starterPlan: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$plan.type", "starter"] },
                                            { $eq: ["$role", "seller"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        businessPlan: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$plan.type", "business"] },
                                            { $eq: ["$role", "seller"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        enterprisePlan: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ["$plan.type", "enterprise"] },
                                            { $eq: ["$role", "seller"] },
                                            { $ne: ["$isAdmin", true] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                    }
                }
            ])
        ]);

        return NextResponse.json({
            success: true,
            users,
            stats: stats[0] || {
                totalUsers: 0,
                sellers: 0,
                customers: 0,
                admins: 0,
                freePlan: 0,
                starterPlan: 0,
                businessPlan: 0,
                enterprisePlan: 0,
            },
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error: any) {
        console.error('Error fetching users:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch users' },
            { status: 500 }
        );
    }
}
