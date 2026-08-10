"use client"

import { useState } from "react"
import { AlertCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function CloseAccountSection() {
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [confirmText, setConfirmText] = useState("")

  const handleCloseAccount = () => {
    if (confirmText === "DELETE MY ACCOUNT") {
      // Handle account deletion
      console.log("Account deleted")
      setShowConfirmModal(false)
      setConfirmText("")
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">Danger Zone</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Irreversible actions that will permanently affect your account
        </p>
      </div>

      {/* Close Account Card */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-semibold text-red-900 mb-2">Close Account</h4>
            <p className="text-sm text-red-800 mb-4">
              Once you close your account, there is no going back. Please be certain. All your data, changelogs, and API
              keys will be permanently deleted.
            </p>
            <Button
              onClick={() => setShowConfirmModal(true)}
              className="bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Close Account
            </Button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-foreground">Close Account?</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              This action cannot be undone. All your data will be permanently deleted. Type{" "}
              <span className="font-mono font-semibold text-foreground">DELETE MY ACCOUNT</span> to confirm.
            </p>
            <input
              type="text"
              placeholder="Type DELETE MY ACCOUNT to confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
            />
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowConfirmModal(false)
                  setConfirmText("")
                }}
                variant="outline"
                className="flex-1 rounded-lg"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCloseAccount}
                disabled={confirmText !== "DELETE MY ACCOUNT"}
                className="flex-1 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium disabled:opacity-50"
              >
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
