/**
 * SITE CONFIGURATION
 * Update these values to customize your application
 */

/** The name of your application */
export const SiteName = "Sello";

/**
 * Footer link type definition
 */
export interface FooterLinkTypes {
  label: string;
  href: string;
  external?: boolean;
}

/**
 * Main site settings interface
 */
export interface SiteSettingsType {
  /** Short name for your application */
  name: string;
  /** Path to logo image for light theme */
  logoUrlLight: string;
  /** Path to logo image for dark theme */
  logoUrlDark: string;
  /** Default theme when user first visits */
  defaultTheme: "system" | "light" | "dark";
  /** Your domain name (used for SEO and metadata) */
  domainName: string;
  /** Full URL of your application */
  domainUrl: string;
}

/**
 * ⚠️  IMPORTANT: Update these settings for your application
 */
export const SiteSettings: SiteSettingsType = {
  name: "Sello",
  logoUrlLight: "/static/images/sello-logo-light.png",
  logoUrlDark: "/static/images/sello-logo-dark.png",
  defaultTheme: "system",
  domainName: "sello.online",
  domainUrl:
    process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : "https://sello.online",
};

/**
 * Footer navigation configuration
 */
interface FooterData {
  Links: FooterLinkTypes[];
  More: FooterLinkTypes[];
}

/**
 * ⚠️  Update these links to match your application's navigation
 */
export const footerData: FooterData = {
  Links: [
    {
      label: "Sign In",
      href: "/en/sign-in",
      external: false,
    },
    {
      label: "Dashboard",
      href: "/en/app",
    },
    {
      label: "Support",
      href: "/support",
    },
  ],
  More: [
    {
      label: "Sign In",
      href: "/en/sign-in",
      external: false,
    },
    {
      label: "Dashboard",
      href: "/en/app",
    },
    {
      label: "Support",
      href: "/support",
    },
  ],
};

/**
 * SOCIAL MEDIA LINKS
 * 
 * ⚠️  Update these with your actual social media profiles
 * Leave empty strings for platforms you don't use
 */
export const SocialLink = {
  facebook: "",
  instagram: "",
  tiktok: "",
  x: "",
  youtube: "",
  linkedin: "",
  pinterest: "",
  snapchat: "",
  reddit: "",
  github: "",
  discord: "",
};

/**
 * LEMON SQUEEZY CONFIGURATION
 * 
 * ⚠️  IMPORTANT: Replace these with your actual Lemon Squeezy store details
 * Get these values from your Lemon Squeezy dashboard
 */
export const lemonSqueezyStoreId = 0; // Replace with your actual store ID
export const lemonSqueezyStoreUrl = ""; // Replace with your store URL
