import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-utils";
import AdminLayoutClient from "@/components/admin/admin-layout-client";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Require admin access - redirects if not admin
    await requireAdmin();

    return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
