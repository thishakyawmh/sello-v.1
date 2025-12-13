"use client";

import { SignUp } from "@clerk/nextjs";
import { dark } from "@clerk/themes";

export default function SignUpForm() {
    return (
        <SignUp
            appearance={{
                baseTheme: dark,
                elements: {
                    rootBox: "mx-auto w-full",
                    card: "shadow-none border border-border bg-black/95 w-full",
                    headerTitle: "text-2xl font-bold text-white",
                    headerSubtitle: "text-gray-400",
                    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                    footerActionLink: "text-primary hover:text-primary/90"
                }
            }}
            forceRedirectUrl="/onboarding"
        />
    );
}
