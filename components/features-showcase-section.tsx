"use client"

import { FolderKanban, FileText, BarChart3, Settings2, ArrowRight, Check } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export function FeaturesShowcaseSection() {
  const features = [
    {
      icon: FolderKanban,
      title: "Project Workspace",
      subtitle: "Organize Every Product Release",
      description:
        "Keep multiple products in one place. Create projects, connect repositories, and manage changelogs with a clean workspace built for shipping teams.",
      benefits: ["Multi-project management", "GitHub repository linking", "Quick project overview"],
      image: "/more-assets/shipnote-projects.png",
      alt: "ShipNote projects workspace",
      color: "from-blue-600 to-cyan-600",
      gradient: "from-blue-50 to-cyan-50",
    },
    {
      icon: FileText,
      title: "Changelog Editor",
      subtitle: "Write Beautiful Release Notes Fast",
      description:
        "Draft and publish polished changelogs with Markdown, version badges, and a clear published state — so your users always know what's new.",
      benefits: ["Markdown-powered editor", "Draft and publish flow", "Versioned release notes"],
      image: "/more-assets/shipnote-edit-changlog-sample.png",
      alt: "ShipNote changelog editor",
      color: "from-purple-600 to-pink-600",
      gradient: "from-purple-50 to-pink-50",
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      subtitle: "Know What Your Users Care About",
      description:
        "Track views, engagement, and publishing performance so you can see which releases land — and improve how you communicate updates.",
      benefits: ["Views and engagement charts", "Publishing performance", "Audience insights"],
      image: "/more-assets/shipnote-analytics.png",
      alt: "ShipNote analytics dashboard",
      color: "from-indigo-600 to-blue-600",
      gradient: "from-indigo-50 to-blue-50",
    },
    {
      icon: Settings2,
      title: "Project Settings",
      subtitle: "Wire Up Sync and Distribution",
      description:
        "Connect GitHub webhooks, manage API keys, and control how changelogs sync and appear — all from one settings hub.",
      benefits: ["GitHub webhook setup", "API key management", "Project-level controls"],
      image: "/more-assets/shipnote-project-seetings.png",
      alt: "ShipNote project settings",
      color: "from-pink-600 to-rose-600",
      gradient: "from-pink-50 to-rose-50",
    },
  ]

  const gallery = [
    {
      src: "/more-assets/shipnote-app-changlogs.png",
      alt: "ShipNote changelogs list",
      label: "All changelogs",
    },
    {
      src: "/more-assets/shipnote-changlog-sample.png",
      alt: "Published changelog detail",
      label: "Published release",
    },
    {
      src: "/more-assets/shipnote-seetings.png",
      alt: "ShipNote account settings",
      label: "Account settings",
    },
  ]

  return (
    <section id="features-section" className="relative w-full py-12 md:py-16 lg:py-20 bg-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-100/20 to-purple-100/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-purple-100/20 to-blue-100/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center space-y-6 mb-16">
          <div className="inline-block">
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full uppercase tracking-wider">
              Product Tour
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
            Everything You Need to{" "}
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              Master Your Releases
            </span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
            Real ShipNote screens — from project setup to analytics — so you can see exactly how release notes go from
            commit to customer.
          </p>
        </div>

        <div className="space-y-16 md:space-y-20">
          {features.map((feature, index) => {
            const Icon = feature.icon
            const isEven = index % 2 === 0

            return (
              <div key={feature.title} className="relative">
                <div
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center ${isEven ? "" : "lg:grid-flow-dense"}`}
                >
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} p-3.5 shadow-xl`}>
                        <Icon className="w-full h-full text-white" strokeWidth={1.5} />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl md:text-4xl font-bold text-foreground">{feature.title}</h3>
                        <p
                          className={`text-lg font-semibold bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`}
                        >
                          {feature.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="text-lg text-muted-foreground leading-relaxed font-light max-w-lg">
                      {feature.description}
                    </p>

                    <div className="space-y-3 pt-4">
                      {feature.benefits.map((benefit) => (
                        <div key={benefit} className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded-full bg-gradient-to-br ${feature.color} p-0.5 flex items-center justify-center flex-shrink-0`}
                          >
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </div>
                          <span className="text-base text-foreground font-medium">{benefit}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href="/signup"
                      className="pt-4 inline-flex items-center gap-2 text-blue-600 font-semibold group/link hover:gap-3 transition-all"
                    >
                      <span>Try it free</span>
                      <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                  <div className={`relative ${isEven ? "" : "lg:col-start-1 lg:row-start-1"}`}>
                    <div
                      className={`relative rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-gradient-to-br ${feature.gradient}`}
                    >
                      <Image
                        src={feature.image}
                        alt={feature.alt}
                        width={1400}
                        height={900}
                        className="w-full h-auto object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent" />
                    </div>
                    <div
                      className={`absolute -bottom-6 -right-6 w-32 h-32 bg-gradient-to-br ${feature.color} rounded-2xl blur-2xl opacity-20 -z-10`}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Extra product screens */}
        <div className="mt-24 md:mt-32">
          <div className="text-center space-y-3 mb-10">
            <h3 className="text-2xl md:text-3xl font-bold text-foreground">More of the product</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Changelogs list, published release pages, and account settings — ready for your team.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <div
                key={item.src}
                className="group rounded-2xl overflow-hidden border border-blue-100/40 shadow-lg bg-white ring-1 ring-black/5"
              >
                <div className="px-3 py-2 border-b border-gray-100 bg-slate-50/80">
                  <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                </div>
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={900}
                  height={700}
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-24 md:mt-32 rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 p-12 md:p-16 lg:p-20 shadow-2xl border border-white/10">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>

          <div className="relative text-center space-y-8">
            <div className="space-y-4">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
                Ready to Transform Your Release Process?
              </h3>
              <p className="text-lg text-blue-100 max-w-2xl mx-auto font-light">
                Join teams using ShipNote to create beautiful, engaging changelogs that keep users informed.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                href="/signup"
                className="bg-white text-blue-600 hover:bg-gray-50 rounded-xl font-semibold px-8 py-4 shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
              >
                Start Your Free Trial
              </Link>
              <Link
                href="/login"
                className="border-2 border-white text-white hover:bg-white/10 rounded-xl font-semibold px-8 py-4 transition-all duration-300 text-lg"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
