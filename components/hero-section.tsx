import { Button } from "@/components/ui/button"
import { Header } from "./header"
import { ArrowRight, Play } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-white via-blue-50/30 to-white pt-0">
      <div className="relative z-20">
        <Header />
      </div>

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-0 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 md:py-16 lg:py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <div className="space-y-6 max-w-4xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Ship Professional Changelogs
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                in Minutes, Not Hours
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground font-medium leading-relaxed max-w-3xl mx-auto">
              The only changelog platform that automatically transforms your Git commits into stunning,
              user-friendly release notes. Save 5+ hours per release while keeping your users engaged and informed.
            </p>

            <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Auto-generate from commits</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>GitHub integration</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Breaking changes detection</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Custom branding</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button
              asChild
              className="bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50 rounded-lg font-semibold px-8 py-3 flex items-center gap-2 shadow-lg"
            >
              <Link href="#features-section">
                <Play className="w-4 h-4" />
                See Product Tour
              </Link>
            </Button>
            <Button
              asChild
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-semibold px-8 py-3 flex items-center gap-2 shadow-lg"
            >
              <Link href="/signup">
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="w-full max-w-5xl mt-12 rounded-2xl overflow-hidden shadow-2xl border border-blue-100/40 bg-white ring-1 ring-black/5">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-blue-50/40">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
              </div>
              <span className="text-xs text-muted-foreground font-medium ml-2">ShipNote Dashboard</span>
            </div>
            <Image
              src="/more-assets/shipnote-dashboard.png"
              alt="ShipNote dashboard overview with changelog stats and recent releases"
              width={1600}
              height={1000}
              priority
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
