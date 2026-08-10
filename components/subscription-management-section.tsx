"use client"

import { AlertCircle, Calendar, CreditCard, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function SubscriptionManagementSection() {
  const [showCancelModal, setShowCancelModal] = useState(false)

  const subscription = {
    status: "active",
    startDate: "2024-10-22",
    renewalDate: "2025-11-22",
    autoRenew: true,
    paymentMethod: "Visa ending in 4242",
  }

  return (
    <div className="bg-white rounded-lg border border-blue-100/20 p-8 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground mb-6">Subscription Management</h2>

      <div className="space-y-4 mb-6">
        {/* Status */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="text-sm font-semibold text-foreground">Subscription Status</p>
              <p className="text-xs text-muted-foreground">Active and in good standing</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">Active</span>
        </div>

        {/* Start Date */}
        <div className="flex items-center justify-between p-4 border border-blue-100/20 rounded-lg">
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-foreground">Subscription Started</p>
              <p className="text-xs text-muted-foreground">{subscription.startDate}</p>
            </div>
          </div>
        </div>

        {/* Renewal Date */}
        <div className="flex items-center justify-between p-4 border border-blue-100/20 rounded-lg">
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-foreground">Next Renewal</p>
              <p className="text-xs text-muted-foreground">{subscription.renewalDate}</p>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="flex items-center justify-between p-4 border border-blue-100/20 rounded-lg">
          <div className="flex items-center gap-3">
            <CreditCard className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-foreground">Payment Method</p>
              <p className="text-xs text-muted-foreground">{subscription.paymentMethod}</p>
            </div>
          </div>
          <Button variant="ghost" className="text-blue-600 hover:bg-blue-50 text-sm">
            Update
          </Button>
        </div>

        {/* Auto-Renew */}
        <div className="flex items-center justify-between p-4 border border-blue-100/20 rounded-lg">
          <div>
            <p className="text-sm font-semibold text-foreground">Auto-Renewal</p>
            <p className="text-xs text-muted-foreground">{subscription.autoRenew ? "Enabled" : "Disabled"}</p>
          </div>
          <Button variant="outline" className="border-blue-200 text-foreground hover:bg-blue-50 text-sm bg-transparent">
            {subscription.autoRenew ? "Disable" : "Enable"}
          </Button>
        </div>
      </div>

      {/* Cancel Subscription */}
      <div className="border-t border-blue-100/20 pt-6">
        <Button
          onClick={() => setShowCancelModal(true)}
          variant="outline"
          className="w-full border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-medium flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Cancel Subscription
        </Button>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-foreground">Cancel Subscription?</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to cancel your subscription? You'll lose access to all premium features at the end
              of your billing cycle.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => setShowCancelModal(false)}
                variant="outline"
                className="flex-1 border-blue-200 text-foreground hover:bg-blue-50 rounded-lg"
              >
                Keep Subscription
              </Button>
              <Button className="flex-1 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium">
                Cancel Subscription
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
