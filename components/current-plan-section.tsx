"use client"

import { Sparkles } from "lucide-react"

export function CurrentPlanSection() {
  return (
    <div className="bg-white rounded-lg border border-blue-100/20 p-8 shadow-sm">
      {/* Current Plan Info */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-2">Current Plan</h2>
        <p className="text-muted-foreground">You are on the Free plan</p>
      </div>

      {/* Coming Soon Message */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200/50">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-2">Pro Plans Coming Soon</h3>
            <p className="text-sm text-muted-foreground">
              We're working on Pro and Max plans with advanced features like unlimited projects, 
              GitHub auto-sync, advanced analytics, and more. Stay tuned!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
