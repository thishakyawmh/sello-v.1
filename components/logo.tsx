"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const Logo = ({ className, href = "/en" }: { className?: string; href?: string }) => {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 font-bold text-2xl text-primary hover:opacity-80 transition-opacity",
        className
      )}
    >
      Sello.
    </Link>
  );
};
