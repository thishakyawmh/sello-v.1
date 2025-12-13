"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import SidebarButton from "@/components/platform/sidebar/sidebar-button";
import {
  ChartAreaIcon,
  CreditCard,
  FileChartLineIcon,
  FileTextIcon,
  Package,
  ShoppingCart,
  User,
  MessageSquare,
  ClipboardList,
} from "lucide-react";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { PlanType } from "@/lib/config/pricing";
import { hasOrderManagement, hasAnalytics } from "@/lib/config/pricing";
import { Badge } from "@/components/ui/badge";
import { getPlanDisplayInfo } from "@/lib/plan-utils";

// setup
const showRecentlyClicked = false;

interface SidebarItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles: string[];
  requiredFeature?: "orderManagement" | "analytics" | "messaging";
}

export function AppSidebar() {
  const [recentlyClicked, setRecentlyClicked] = useState<string[]>([]);
  const [userPlan, setUserPlan] = useState<PlanType>("free");

  const { user } = useUser();
  const userRole = (user?.publicMetadata?.role as string) || "seller";

  // Fetch user plan from database
  useEffect(() => {
    const fetchUserPlan = async () => {
      if (!user?.id) return;

      try {
        const response = await fetch("/api/user/plan");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.plan) {
            setUserPlan(data.plan.type || "free");
          }
        }
      } catch (error) {
        console.error("Error fetching user plan:", error);
      }
    };

    fetchUserPlan();
  }, [user?.id]);

  useEffect(() => {
    // Only retrieve clicked paths if showRecentlyClicked is true
    if (showRecentlyClicked) {
      const storedPaths = JSON.parse(
        Cookies.get("clickedPaths") || "[]"
      ) as string[];
      setRecentlyClicked(storedPaths);
    }
  }, []);

  const handleSidebarButtonClick = (path: string) => {
    // Only track recent clicks if showRecentlyClicked is true
    if (!showRecentlyClicked) return;

    // Retrieve the current cookies and parse them
    const currentPaths = JSON.parse(
      Cookies.get("clickedPaths") || "[]"
    ) as string[];

    // Remove the clicked path if it already exists to avoid duplicates
    const filteredPaths = currentPaths.filter((p) => p !== path);

    // Add the new path to the front of the array
    filteredPaths.unshift(path);

    // Keep only the last three clicked paths
    if (filteredPaths.length > 3) {
      filteredPaths.splice(3); // Remove paths beyond the third
    }

    // Save the updated paths back to the cookies
    Cookies.set("clickedPaths", JSON.stringify(filteredPaths));
    setRecentlyClicked(filteredPaths); // Update state to re-render recently clicked buttons
  };

  // Check if item should be visible based on plan features
  const isItemVisibleForPlan = (item: SidebarItem): boolean => {
    if (!item.requiredFeature) return true;

    switch (item.requiredFeature) {
      case "orderManagement":
        return hasOrderManagement(userPlan);
      case "analytics":
        return hasAnalytics(userPlan);
      case "messaging":
        return hasOrderManagement(userPlan); // Messaging is tied to order management
      default:
        return true;
    }
  };

  // Filter items based on role and plan
  const filteredItems = sidebarItems.filter((item) => {
    // Check role first
    if (!item.roles.includes(userRole)) return false;

    // Then check plan features
    return isItemVisibleForPlan(item);
  });

  // Filter out the recently clicked items from sidebarItems only if showRecentlyClicked is true
  const finalSidebarItems = showRecentlyClicked
    ? filteredItems.filter((item) => !recentlyClicked.includes(item.path))
    : filteredItems;

  const planInfo = getPlanDisplayInfo(userPlan);

  return (
    <Sidebar className="bg-background">
      <SidebarHeader className="bg-background">
        <div className="py-2 px-2">
          <Logo />
          {/* Plan Badge */}
          {userRole === "seller" && (
            <div className="mt-2">
              <Badge
                variant="secondary"
                className={`text-xs ${planInfo.badgeColor}`}
              >
                {planInfo.name} Plan
              </Badge>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent className="bg-background">
        {/* Recently Clicked Section - only show if showRecentlyClicked is true */}
        {showRecentlyClicked && recentlyClicked.length > 0 && (
          <SidebarGroup className="space-y-1 sticky top-0 z-50 bg-background  ">
            <p className="text-xs pb-1 text-muted-foreground">Recently</p>
            {recentlyClicked.map((path, idx) => {
              const item = sidebarItems.find((item) => item.path === path);
              return item ? (
                <SidebarButton
                  key={idx}
                  path={item.path}
                  onClick={() => handleSidebarButtonClick(item.path)} // Pass the click handler
                >
                  {item.icon}
                  <span>{item.label}</span>
                </SidebarButton>
              ) : null;
            })}
          </SidebarGroup>
        )}
        {/* Main Navigation Section */}
        <SidebarGroup className="space-y-1">
          {finalSidebarItems.map((data, idx) => (
            <SidebarButton
              key={idx}
              path={data.path}
              onClick={() => handleSidebarButtonClick(data.path)} // Pass the click handler
            >
              {data.icon}
              <span>{data.label}</span>
            </SidebarButton>
          ))}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}

/**
 * Sidebar items configuration
 * 
 * For sellers:
 * - Free/Starter: Dashboard, My Stores, Billing, Profile
 * - Business/Enterprise: + Order List, Analytics
 * 
 * For customers: My Orders, My Cart, Messages, Profile
 */
const sidebarItems: SidebarItem[] = [
  // ============ SELLER ITEMS ============
  {
    label: "Dashboard",
    icon: <ChartAreaIcon className="w-4 h-4" />,
    path: "/app",
    roles: ["seller"],
  },
  {
    label: "My Stores",
    icon: <FileTextIcon className="w-4 h-4" />,
    path: "/app/stores",
    roles: ["seller"],
  },
  {
    label: "Order List",
    icon: <ClipboardList className="w-4 h-4" />,
    path: "/app/orders",
    roles: ["seller"],
    requiredFeature: "orderManagement", // Only for Business/Enterprise
  },
  {
    label: "Analytics",
    icon: <FileChartLineIcon className="w-4 h-4" />,
    path: "/app/analytics",
    roles: ["seller"],
    requiredFeature: "analytics", // Only for Business/Enterprise
  },
  {
    label: "Billing",
    icon: <CreditCard className="w-4 h-4" />,
    path: "/app/billing",
    roles: ["seller"],
  },
  {
    label: "Profile",
    icon: <User className="w-4 h-4" />,
    path: "/app/account/profile",
    roles: ["seller"],
  },

  // ============ CUSTOMER ITEMS ============
  {
    label: "My Orders",
    icon: <Package className="w-4 h-4" />,
    path: "/app/account/orders",
    roles: ["customer"],
  },
  {
    label: "My Cart",
    icon: <ShoppingCart className="w-4 h-4" />,
    path: "/app/account/cart",
    roles: ["customer"],
  },
  {
    label: "Messages",
    icon: <MessageSquare className="w-4 h-4" />,
    path: "/app/account/messages",
    roles: ["customer"],
  },
  {
    label: "Profile",
    icon: <User className="w-4 h-4" />,
    path: "/app/account/profile",
    roles: ["customer"],
  },
];
