"use client";

import DynamicBreadcrumb from "@/components/platform/dynamic-breadcrumb";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div>
        <DynamicBreadcrumb />
        {children}
      </div>
    </>
  );
}
