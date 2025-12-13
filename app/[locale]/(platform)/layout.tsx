"use client";

import LoadUserData from "@/components/load-user-data";
import { AppSidebar } from "@/components/platform/sidebar/app-sidebar";
import SidebarHeader from "@/components/platform/sidebar/sidebar-header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppProvider } from "@/context/app";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

interface Layout {
  children: React.ReactNode;
}

export default function PlatformLayout({ children }: Layout) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user) {
      if (!user.publicMetadata.role) {
        router.push("/onboarding");
      } else if (user.publicMetadata.role === "admin" && pathname === "/app") {
        router.push("/admin");
      } else if (user.publicMetadata.role === "customer" && pathname === "/app") {
        router.push("/app/account");
      }
    }
  }, [isLoaded, user, pathname, router]);

  if (isLoaded && user && user.publicMetadata.role === "admin" && pathname === "/app") {
    return null;
  }
  if (isLoaded && user && user.publicMetadata.role === "customer" && pathname === "/app") {
    return null;
  }

  return (
    <>
      <AppProvider>
        <SidebarProvider>
          <AppSidebar />
          <main className="w-full">
            <SidebarHeader />
            <div
              className={cn(
                "mx-auto mt-10",
                pathname !== "/profile" && "max-w-screen-xl px-4 md:px-10"
              )}
            >
              {children}
            </div>
            <LoadUserData />
          </main>
        </SidebarProvider>
      </AppProvider>
    </>
  );
}
