"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    Search,
    Shield,
    User,
    MoreVertical,
    Crown,
    Rocket,
    Sparkles,
    Zap,
    UserCheck,
    Store,
    ArrowLeft,
    Loader2,
    RefreshCw
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";

interface UserData {
    _id: string;
    id: string;
    firstName?: string;
    lastName?: string;
    emailAddress: string[];
    picture?: string;
    role: 'admin' | 'seller' | 'customer';
    isAdmin: boolean;
    plan: {
        type: 'free' | 'starter' | 'business' | 'enterprise';
        name: string;
        subscriptionId?: string;
        currentPeriodEnd?: string;
    };
    createdAt: string;
}

const planColors: Record<string, string> = {
    free: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    starter: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    business: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    enterprise: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

const planIcons: Record<string, React.ReactNode> = {
    free: <Zap className="w-3 h-3" />,
    starter: <Sparkles className="w-3 h-3" />,
    business: <Rocket className="w-3 h-3" />,
    enterprise: <Crown className="w-3 h-3" />,
};

const planNames: Record<string, string> = {
    free: "Free",
    starter: "Starter ($9/mo)",
    business: "Business ($29/mo)",
    enterprise: "Enterprise ($79/mo)",
};

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState<string>("all");
    const [planFilter, setPlanFilter] = useState<string>("all");

    // Plan change dialog
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [newPlan, setNewPlan] = useState<string>("");
    const [changingPlan, setChangingPlan] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const syncUsers = async () => {
        try {
            setSyncing(true);
            const response = await fetch('/api/admin/sync-users', { method: 'POST' });
            if (!response.ok) throw new Error('Failed to sync users');
            const data = await response.json();
            toast.success(`Synced ${data.syncResults.created} new users, updated ${data.syncResults.updated}`);
            fetchUsers();
        } catch (error) {
            console.error('Error syncing users:', error);
            toast.error('Failed to sync users');
        } finally {
            setSyncing(false);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/admin/users');
            if (!response.ok) throw new Error('Failed to fetch users');
            const data = await response.json();
            setUsers(data.users || []);
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const updateUserRole = async (userId: string, newRole: 'admin' | 'seller' | 'customer') => {
        try {
            const response = await fetch(`/api/admin/users/${userId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: newRole })
            });

            if (!response.ok) throw new Error('Failed to update role');

            toast.success('User role updated successfully');
            fetchUsers();
        } catch (error) {
            console.error('Error updating user:', error);
            toast.error('Failed to update user role');
        }
    };

    const updateUserPlan = async () => {
        if (!selectedUser || !newPlan) return;

        setChangingPlan(true);
        try {
            const response = await fetch(`/api/admin/users/${selectedUser.id}/plan`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    planType: newPlan,
                    planName: planNames[newPlan].split(" ")[0] // "Starter", "Business", etc.
                })
            });

            if (!response.ok) throw new Error('Failed to update plan');

            toast.success(`User plan updated to ${planNames[newPlan]}`);
            setSelectedUser(null);
            setNewPlan("");
            fetchUsers();
        } catch (error) {
            console.error('Error updating plan:', error);
            toast.error('Failed to update user plan');
        } finally {
            setChangingPlan(false);
        }
    };

    const openPlanDialog = (user: UserData) => {
        setSelectedUser(user);
        setNewPlan(user.plan?.type || 'free');
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.emailAddress?.[0]?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        const matchesPlan = planFilter === 'all' || user.plan?.type === planFilter;

        return matchesSearch && matchesRole && matchesPlan;
    });

    const getRoleBadge = (role: string, isAdmin: boolean) => {
        if (isAdmin || role === 'admin') {
            return <Badge variant="destructive"><Shield className="mr-1 h-3 w-3" />Admin</Badge>;
        }
        if (role === 'seller') {
            return <Badge variant="default"><Store className="mr-1 h-3 w-3" />Seller</Badge>;
        }
        return <Badge variant="secondary"><UserCheck className="mr-1 h-3 w-3" />Customer</Badge>;
    };

    const getPlanBadge = (plan: UserData['plan'], user: UserData) => {
        // Admins don't have billing plans
        if (user.isAdmin || user.role === 'admin') {
            return <Badge variant="outline" className="text-muted-foreground">N/A</Badge>;
        }
        // Customers don't have billing plans
        if (user.role === 'customer') {
            return <Badge variant="outline" className="text-muted-foreground">N/A</Badge>;
        }
        // Sellers have billing plans
        const planType = plan?.type || 'free';
        return (
            <Badge className={`${planColors[planType]} gap-1`} variant="secondary">
                {planIcons[planType]}
                {planType.charAt(0).toUpperCase() + planType.slice(1)}
            </Badge>
        );
    };

    // Stats - properly separate admins from sellers/customers
    const stats = {
        total: users.length,
        // Sellers: role is 'seller' and NOT admin
        sellers: users.filter(u => u.role === 'seller' && !u.isAdmin).length,
        // Customers: role is 'customer' and NOT admin
        customers: users.filter(u => u.role === 'customer' && !u.isAdmin).length,
        // Admins: isAdmin true OR role is 'admin'
        admins: users.filter(u => u.isAdmin || u.role === 'admin').length,
        // Plan counts - ONLY for sellers (not admins or customers)
        freePlan: users.filter(u => u.role === 'seller' && !u.isAdmin && (u.plan?.type === 'free' || !u.plan?.type)).length,
        starterPlan: users.filter(u => u.role === 'seller' && !u.isAdmin && u.plan?.type === 'starter').length,
        businessPlan: users.filter(u => u.role === 'seller' && !u.isAdmin && u.plan?.type === 'business').length,
        enterprisePlan: users.filter(u => u.role === 'seller' && !u.isAdmin && u.plan?.type === 'enterprise').length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <Link href="/admin">
                        <Button variant="ghost" className="mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight">Users Management</h1>
                    <p className="text-muted-foreground">Manage all platform users, roles, and billing plans</p>
                </div>
                <Button onClick={syncUsers} disabled={syncing} variant="outline">
                    <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                    {syncing ? 'Syncing...' : 'Sync Users from Clerk'}
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-9">
                <Card className="md:col-span-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-purple-600">Admins</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.admins}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-600">Sellers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.sellers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-green-600">Customers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.customers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Free</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.freePlan}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-600">Starter</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.starterPlan}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-purple-600">Business</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.businessPlan}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-amber-600">Enterprise</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.enterprisePlan}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>View and manage user roles and billing plans</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-4 mb-4">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Filter by role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="admin">Admins</SelectItem>
                                <SelectItem value="seller">Sellers</SelectItem>
                                <SelectItem value="customer">Customers</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={planFilter} onValueChange={setPlanFilter}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Filter by plan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Plans</SelectItem>
                                <SelectItem value="free">Free</SelectItem>
                                <SelectItem value="starter">Starter</SelectItem>
                                <SelectItem value="business">Business</SelectItem>
                                <SelectItem value="enterprise">Enterprise</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredUsers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No users found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <TableRow key={user._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        {user.picture ? (
                                                            <img
                                                                src={user.picture}
                                                                alt={user.firstName || 'User'}
                                                                className="h-8 w-8 rounded-full"
                                                            />
                                                        ) : (
                                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                                <User className="h-4 w-4" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium">
                                                                {user.firstName} {user.lastName}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {user.emailAddress?.[0]}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{getRoleBadge(user.role, user.isAdmin)}</TableCell>
                                                <TableCell>{getPlanBadge(user.plan, user)}</TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {new Date(user.createdAt).toLocaleDateString()}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                                                            <DropdownMenuItem onClick={() => updateUserRole(user.id, 'admin')}>
                                                                <Shield className="mr-2 h-4 w-4" />
                                                                Make Admin
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => updateUserRole(user.id, 'seller')}>
                                                                <Store className="mr-2 h-4 w-4" />
                                                                Make Seller
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => updateUserRole(user.id, 'customer')}>
                                                                <UserCheck className="mr-2 h-4 w-4" />
                                                                Make Customer
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuLabel>Change Plan</DropdownMenuLabel>
                                                            <DropdownMenuItem onClick={() => openPlanDialog(user)}>
                                                                <Crown className="mr-2 h-4 w-4" />
                                                                Change Billing Plan
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Plan Change Dialog */}
            <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Change Billing Plan</DialogTitle>
                        <DialogDescription>
                            Update the subscription plan for {selectedUser?.firstName} {selectedUser?.lastName}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            {selectedUser?.picture ? (
                                <img
                                    src={selectedUser.picture}
                                    alt={selectedUser.firstName || 'User'}
                                    className="h-10 w-10 rounded-full"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                    <User className="h-5 w-5" />
                                </div>
                            )}
                            <div>
                                <p className="font-medium">{selectedUser?.firstName} {selectedUser?.lastName}</p>
                                <p className="text-sm text-muted-foreground">{selectedUser?.emailAddress?.[0]}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Current Plan</Label>
                            <div>{selectedUser && getPlanBadge(selectedUser.plan, selectedUser)}</div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="new-plan">New Plan</Label>
                            <Select value={newPlan} onValueChange={setNewPlan}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="free">
                                        <div className="flex items-center gap-2">
                                            <Zap className="w-4 h-4" />
                                            Free
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="starter">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4" />
                                            Starter ($9/month)
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="business">
                                        <div className="flex items-center gap-2">
                                            <Rocket className="w-4 h-4" />
                                            Business ($29/month)
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="enterprise">
                                        <div className="flex items-center gap-2">
                                            <Crown className="w-4 h-4" />
                                            Enterprise ($79/month)
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-800 dark:text-amber-200 text-sm">
                            <strong>Note:</strong> This will manually override the user's plan.
                            Use this for customer support or promotional purposes.
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSelectedUser(null)}>
                            Cancel
                        </Button>
                        <Button onClick={updateUserPlan} disabled={changingPlan || newPlan === selectedUser?.plan?.type}>
                            {changingPlan ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                "Update Plan"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
