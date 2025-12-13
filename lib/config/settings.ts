export const SiteName = "Sello";

export interface FooterLinkTypes {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteSettingsType {
  name: string;
  logoUrlLight: string;
  logoUrlDark: string;
  defaultTheme: "system" | "light" | "dark";
  domainName: string;
  domainUrl: string;
}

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

interface FooterData {
  Links: FooterLinkTypes[];
  More: FooterLinkTypes[];
}

export const footerData: FooterData = {
  Links: [
    { label: "Sign In", href: "/en/sign-in", external: false },
    { label: "Dashboard", href: "/en/app" },
    { label: "Support", href: "/support" },
  ],
  More: [
    { label: "Sign In", href: "/en/sign-in", external: false },
    { label: "Dashboard", href: "/en/app" },
    { label: "Support", href: "/support" },
  ],
};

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

export const lemonSqueezyStoreId = 0;
export const lemonSqueezyStoreUrl = "";
