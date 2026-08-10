"use client"

import { useState } from "react"
import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false)

  const pricingPlans = [
    {
      name: "Free",
      monthlyPrice: "$0",
      annualPrice: "$0",
      monthlyEquivalent: null,
      monthlyPriceNumber: "0",
      features: [
        { text: "1 project", included: true },
        { text: "5 changelogs", included: true },
        { text: "1 GitHub import (manual)", included: true },
        { text: "Read-only API (GET endpoints)", included: true },
        { text: "1,000 API requests/month", included: true },
        { text: "Customizable widget", included: false },
        { text: "Analytics", included: false },
        { text: "GitHub auto-sync", included: false },
        { text: "Email notifications", included: false },
      ],
      buttonText: "Get Started Free",
      popular: false,
      isFree: true,
    },
    {
      name: "Pro",
      monthlyPrice: "$29",
      annualPrice: "$278",
      monthlyEquivalent: "$23",
      monthlyPriceNumber: "29",
      monthlySavings: "6",
      features: [
        { text: "3 projects", included: true },
        { text: "1,000 changelogs", included: true },
        { text: "100 GitHub imports (manual)", included: true },
        { text: "Customizable widget", included: true },
        { text: "Read-only API (GET endpoints)", included: true },
        { text: "50,000 API requests/month", included: true },
        { text: "Full analytics", included: true },
        { text: "100 GitHub auto-sync", included: true },
        { text: "1,000 email notifications/month", included: true },
      ],
      buttonText: "Coming Soon",
      popular: true,
      isFree: false,
    },
    {
      name: "Max",
      monthlyPrice: "$99",
      annualPrice: "$950",
      monthlyEquivalent: "$79",
      monthlyPriceNumber: "99",
      monthlySavings: "20",
      features: [
        { text: "Unlimited projects", included: true },
        { text: "Unlimited changelogs", included: true },
        { text: "Unlimited GitHub imports", included: true },
        { text: "Customizable widget", included: true },
        { text: "Read-only API (GET endpoints)", included: true },
        { text: "500,000 API requests/month", included: true },
        { text: "Advanced analytics + export", included: true },
        { text: "Unlimited GitHub auto-sync", included: true },
        { text: "10,000 email notifications/month", included: true },
      ],
      buttonText: "Coming Soon",
      popular: false,
      isFree: false,
    },
  ]

  return (
    <section
      id="pricing-section"
      className="relative w-full px-6 py-12 md:py-16 lg:py-20 bg-gradient-to-b from-white to-blue-50/30"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">Simple, Transparent Pricing</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the perfect plan for your team. Always flexible to scale.
          </p>
        </div>

        <div className="flex justify-center mb-12">
          <div className="inline-flex gap-2 p-1 bg-blue-100/50 rounded-lg border border-blue-200/50">
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                isAnnual ? "bg-white text-blue-600 shadow-md" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Billed Annually
            </button>
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                !isAnnual ? "bg-white text-blue-600 shadow-md" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Billed Monthly
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${
                plan.popular
                  ? "md:scale-105 bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl border-2 border-blue-500"
                  : plan.isFree
                  ? "bg-white border-2 border-gray-200 hover:border-gray-300 hover:shadow-lg"
                  : "bg-white border border-blue-100/30 hover:border-blue-200/50 hover:shadow-lg"
              }`}
            >
              {plan.popular && (
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
              )}

              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <h3 className={`text-2xl font-bold ${plan.popular ? "text-white" : "text-foreground"}`}>
                    {plan.name}
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-foreground"}`}>
                      {plan.monthlyPrice === "Custom"
                        ? "Custom"
                        : isAnnual && plan.monthlyEquivalent
                        ? plan.monthlyEquivalent
                        : isAnnual
                        ? plan.annualPrice
                        : plan.monthlyPrice}
                    </span>
                    {plan.monthlyPrice !== "Custom" && (
                      <span className={`text-sm ${plan.popular ? "text-white/70" : "text-muted-foreground"}`}>
                        {isAnnual && plan.monthlyEquivalent ? "/month" : isAnnual ? "/year" : "/month"}
                      </span>
                    )}
                  </div>
                  {isAnnual && plan.monthlyEquivalent && plan.monthlyPrice !== "Custom" && plan.monthlySavings && (
                    <p className={`text-xs ${plan.popular ? "text-white/60" : "text-muted-foreground"}`}>
                      Save ${plan.monthlySavings}/month when billed annually
                    </p>
                  )}
                </div>

                <Button
                  className={`w-full rounded-lg font-semibold py-3 transition-all ${
                    plan.isFree
                      ? "bg-gray-100 text-gray-900 hover:bg-gray-200 border border-gray-300"
                      : plan.popular
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                  }`}
                >
                  {plan.buttonText}
                </Button>

                <div className={`space-y-3 pt-4 ${plan.popular ? "border-t border-white/10" : "border-t border-gray-200"}`}>
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      {feature.included ? (
                        <Check
                          className={`w-5 h-5 flex-shrink-0 ${
                            plan.popular ? "text-white" : plan.isFree ? "text-gray-600" : "text-blue-600"
                          }`}
                        />
                      ) : (
                        <X
                          className={`w-5 h-5 flex-shrink-0 ${
                            plan.popular ? "text-white/40" : "text-gray-300"
                          }`}
                        />
                      )}
                      <span
                        className={`text-sm ${
                          plan.popular
                            ? feature.included
                              ? "text-white/90"
                              : "text-white/50 line-through"
                            : feature.included
                            ? "text-foreground"
                            : "text-muted-foreground line-through"
                        }`}
                      >
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
