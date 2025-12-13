"use client";

import type React from "react";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Check, Star, Zap, Sparkles, Rocket, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SelloPlans, PlanType } from "@/lib/config/pricing";
import CheckoutButton from "@/components/buttons/checkout-button";
import { useAppContext } from "@/context/app";

// Plan icons
const planIcons: Record<PlanType, React.ReactNode> = {
  free: <Zap className="w-5 h-5" />,
  starter: <Sparkles className="w-5 h-5" />,
  business: <Rocket className="w-5 h-5" />,
  enterprise: <Crown className="w-5 h-5" />,
};

export default function Pricing({
  className,
  onlyPricingCard,
}: {
  className?: string;
  onlyPricingCard?: boolean;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const { billing } = useAppContext();

  return (
    <section
      id="pricing"
      className={cn(
        "py-16 bg-gradient-to-br from-background via-background to-muted/20",
        className
      )}
      ref={ref}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        {!onlyPricingCard && (
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center justify-center p-1.5 bg-primary/10 rounded-full mb-4">
              <span className="text-primary text-xs font-medium px-2 py-0.5 bg-primary/10 rounded-full">
                Simple Pricing
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Choose Your Plan
            </h2>
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              No commissions. No hidden fees. Just simple subscription pricing that scales with your business.
            </p>
          </motion.div>
        )}

        {/* Pricing Cards Grid - 4 columns for 4 plans */}
        <div className="relative">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 rounded-3xl blur-3xl" />

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
            {SelloPlans.map((plan, index) => {
              const isCurrentPlan = billing?.details?.id === plan.id;

              return (
                <motion.div
                  key={index}
                  className={cn(
                    "relative group",
                    plan.popular && "lg:scale-105 z-10"
                  )}
                  initial={{ opacity: 0, y: 40 }}
                  animate={
                    isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                  }
                  transition={{
                    duration: 0.6,
                    delay: index * 0.1,
                    ease: "easeOut",
                  }}
                >
                  {/* Popular badge */}
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-20">
                      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs font-semibold py-1 px-4 rounded-full shadow-lg border border-primary/20">
                        <span className="flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          Most Popular
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Card */}
                  <div
                    className={cn(
                      "relative h-full bg-card/50 backdrop-blur-sm rounded-xl p-5 transition-all duration-300",
                      "border border-border/50 shadow-lg hover:shadow-2xl",
                      "group-hover:border-primary/30 group-hover:-translate-y-1",
                      plan.popular &&
                      "border-primary/30 bg-gradient-to-br from-card to-primary/5"
                    )}
                  >
                    {/* Plan header with icon */}
                    <div className="flex items-start gap-3 mb-4">
                      <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        plan.id === "free" && "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                        plan.id === "starter" && "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
                        plan.id === "business" && "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
                        plan.id === "enterprise" && "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
                      )}>
                        {planIcons[plan.id]}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">
                          {plan.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {plan.description}
                        </p>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="mb-5">
                      <div className="flex items-baseline gap-1 mb-1">
                        <span className="text-3xl font-bold text-foreground">
                          {plan.billingCycle === "free" ? "Free" : `${plan.currencySymbol}${plan.price}`}
                        </span>
                        {plan.billingCycle !== "free" && (
                          <span className="text-muted-foreground text-sm font-medium">
                            /month
                          </span>
                        )}
                      </div>
                      {plan.billingCycle !== "free" && (
                        <p className="text-xs text-muted-foreground">
                          Billed monthly
                        </p>
                      )}
                    </div>

                    {/* Features */}
                    <div className="mb-5 flex-grow">
                      <ul className="space-y-2.5">
                        {plan.featureList.map((feature, idx) => (
                          <li
                            key={`${plan.id}-feature-${idx}`}
                            className="flex items-start gap-2 group/feature"
                          >
                            <div className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center mt-0.5 bg-primary/10 text-primary">
                              <Check className="w-2.5 h-2.5" />
                            </div>
                            <span className="text-xs leading-relaxed text-foreground group-hover/feature:text-primary transition-colors">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CTA Button */}
                    {plan.id === "free" ? (
                      <button
                        disabled={isCurrentPlan}
                        className={cn(
                          "w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200",
                          "bg-muted hover:bg-muted/80 text-foreground border border-border hover:border-primary/30",
                          isCurrentPlan && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {isCurrentPlan ? "Current Plan" : "Get Started Free"}
                      </button>
                    ) : (
                      <CheckoutButton
                        priceId={plan.priceId}
                        variantId={plan.variantId}
                        disabled={isCurrentPlan}
                        mode="subscription"
                        className={cn(
                          "w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200",
                          "hover:scale-105 hover:shadow-lg active:scale-95",
                          plan.popular
                            ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
                            : "bg-muted hover:bg-muted/80 text-foreground border border-border hover:border-primary/30"
                        )}
                      >
                        {isCurrentPlan ? "Current Plan" : plan.displayButtonName}
                      </CheckoutButton>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Trust indicators */}
        {!onlyPricingCard && (
          <motion.div
            className="mt-12 text-center"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <p className="text-sm text-muted-foreground">
              ✓ No setup fees &nbsp; ✓ No transaction fees &nbsp; ✓ Cancel anytime
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
