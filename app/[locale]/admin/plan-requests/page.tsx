"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Loader2,
    CheckCircle2,
    XCircle,
    Clock,
    ArrowUp,
    ArrowDown,
    CreditCard,
    DollarSign,
    Users,
    TrendingUp
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PlanChangeRequest {
    _id: string;
    userId: string;
    userEmail: string;
    userName: string;
    currentPlan: string;
    requestedPlan: string;
    type: "upgrade" | "downgrade";
    status: "pending" | "approved" | "rejected";
    planPrice: number;
    paymentDetails: {
        cardLast4: string;
        cardBrand: string;
    };
    adminNote?: string;
    createdAt: string;
    approvedAt?: string;
    rejectedAt?: string;
}

export default function PlanChangeRequestsPage() {
    const [requests, setRequests] = useState<PlanChangeRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("pending");
    const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
    const [actionDialog, setActionDialog] = useState<{
        open: boolean;
        request: PlanChangeRequest | null;
        action: "approve" | "reject" | null;
    }>({ open: false, request: null, action: null });
    const [adminNote, setAdminNote] = useState("");
    const [processing, setProcessing] = useState(false);

    // Calculate total revenue from approved requests
    const [totalRevenue, setTotalRevenue] = useState(0);

    useEffect(() => {
        fetchRequests(activeTab);
    }, [activeTab]);

    const fetchRequests = async (status: string) => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/plan-requests?status=${status}`);
            const data = await response.json();

            if (data.success) {
                setRequests(data.requests);
                setCounts(data.counts);

                // Calculate total revenue from approved requests
                if (status === "approved") {
                    const revenue = data.requests.reduce((sum: number, req: PlanChangeRequest) =>
                        sum + (req.planPrice || 0), 0
                    );
                    setTotalRevenue(revenue);
                }
            } else {
                toast.error(data.error || "Failed to fetch requests");
            }
        } catch (error) {
            console.error("Error fetching requests:", error);
            toast.error("Failed to load plan change requests");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async () => {
        if (!actionDialog.request || !actionDialog.action) return;

        setProcessing(true);
        try {
            const response = await fetch("/api/admin/plan-requests", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    requestId: actionDialog.request._id,
                    action: actionDialog.action,
                    adminNote
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);
                setActionDialog({ open: false, request: null, action: null });
                setAdminNote("");
                fetchRequests(activeTab);
            } else {
                toast.error(data.error || "Action failed");
            }
        } catch (error) {
            console.error("Error processing action:", error);
            toast.error("Something went wrong");
        } finally {
            setProcessing(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "pending":
                return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800">
                    <Clock className="w-3 h-3 mr-1" /> Pending
                </Badge>;
            case "approved":
                return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
                </Badge>;
            case "rejected":
                return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800">
                    <XCircle className="w-3 h-3 mr-1" /> Rejected
                </Badge>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Plan Change Requests</h1>
                <p className="text-muted-foreground">
                    Review and manage seller plan upgrade/downgrade requests
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending</CardTitle>
                        <Clock className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{counts.pending}</div>
                        <p className="text-xs text-muted-foreground">Awaiting review</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Approved</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{counts.approved}</div>
                        <p className="text-xs text-muted-foreground">Plan changes completed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Rejected</CardTitle>
                        <XCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{counts.rejected}</div>
                        <p className="text-xs text-muted-foreground">Requests declined</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">LKR {totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">From approved plans</p>
                    </CardContent>
                </Card>
            </div>

            {/* Requests Table */}
            <Card>
                <CardHeader>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="pending" className="gap-2">
                                <Clock className="w-4 h-4" />
                                Pending
                                {counts.pending > 0 && (
                                    <Badge variant="secondary" className="ml-1">{counts.pending}</Badge>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="approved" className="gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                Approved
                            </TabsTrigger>
                            <TabsTrigger value="rejected" className="gap-2">
                                <XCircle className="w-4 h-4" />
                                Rejected
                            </TabsTrigger>
                            <TabsTrigger value="all" className="gap-2">
                                All
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No {activeTab !== "all" ? activeTab : ""} requests found</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Plan Change</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    {activeTab === "pending" && <TableHead>Actions</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests.map((request) => (
                                    <TableRow key={request._id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{request.userName}</p>
                                                <p className="text-sm text-muted-foreground">{request.userEmail}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline">{request.currentPlan}</Badge>
                                                <span className="text-muted-foreground">→</span>
                                                <Badge variant="default">{request.requestedPlan}</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    request.type === "upgrade"
                                                        ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                                                        : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                                                )}
                                            >
                                                {request.type === "upgrade" ? (
                                                    <ArrowUp className="w-3 h-3 mr-1" />
                                                ) : (
                                                    <ArrowDown className="w-3 h-3 mr-1" />
                                                )}
                                                {request.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium">LKR {request.planPrice}</span>/mo
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1 text-sm">
                                                <CreditCard className="w-4 h-4" />
                                                {request.paymentDetails?.cardBrand} •••• {request.paymentDetails?.cardLast4}
                                            </div>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {formatDate(request.createdAt)}
                                        </TableCell>
                                        {activeTab === "pending" && (
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => setActionDialog({
                                                            open: true,
                                                            request,
                                                            action: "approve"
                                                        })}
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-red-600 hover:text-red-700"
                                                        onClick={() => setActionDialog({
                                                            open: true,
                                                            request,
                                                            action: "reject"
                                                        })}
                                                    >
                                                        <XCircle className="w-4 h-4 mr-1" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Action Confirmation Dialog */}
            <Dialog open={actionDialog.open} onOpenChange={(open) => {
                if (!open) {
                    setActionDialog({ open: false, request: null, action: null });
                    setAdminNote("");
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {actionDialog.action === "approve" ? "Approve" : "Reject"} Plan Change Request
                        </DialogTitle>
                        <DialogDescription>
                            {actionDialog.action === "approve" ? (
                                <span>
                                    This will change the user&apos;s plan from <strong>{actionDialog.request?.currentPlan}</strong> to{" "}
                                    <strong>{actionDialog.request?.requestedPlan}</strong> and record the revenue.
                                </span>
                            ) : (
                                <span>
                                    This will reject the plan change request. The user will be notified.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    {actionDialog.request && (
                        <div className="space-y-4">
                            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">User:</span>
                                    <span className="font-medium">{actionDialog.request.userName}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Email:</span>
                                    <span>{actionDialog.request.userEmail}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Plan Change:</span>
                                    <span>{actionDialog.request.currentPlan} → {actionDialog.request.requestedPlan}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Monthly Price:</span>
                                    <span className="font-medium">LKR {actionDialog.request.planPrice}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Admin Note (optional)</label>
                                <Textarea
                                    placeholder={actionDialog.action === "reject"
                                        ? "Reason for rejection..."
                                        : "Any notes about this approval..."
                                    }
                                    value={adminNote}
                                    onChange={(e) => setAdminNote(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setActionDialog({ open: false, request: null, action: null });
                                setAdminNote("");
                            }}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant={actionDialog.action === "approve" ? "default" : "destructive"}
                            onClick={handleAction}
                            disabled={processing}
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : actionDialog.action === "approve" ? (
                                <>
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    Approve & Update Plan
                                </>
                            ) : (
                                <>
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject Request
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
