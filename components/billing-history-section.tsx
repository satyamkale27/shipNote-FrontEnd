"use client"

import { Download, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"

export function BillingHistorySection() {
  const invoices = [
    {
      id: "INV-001",
      date: "2025-10-22",
      amount: "$29.00",
      status: "Paid",
      description: "Professional Plan - Monthly",
    },
    {
      id: "INV-002",
      date: "2025-09-22",
      amount: "$29.00",
      status: "Paid",
      description: "Professional Plan - Monthly",
    },
    {
      id: "INV-003",
      date: "2025-08-22",
      amount: "$29.00",
      status: "Paid",
      description: "Professional Plan - Monthly",
    },
    {
      id: "INV-004",
      date: "2025-07-22",
      amount: "$29.00",
      status: "Paid",
      description: "Professional Plan - Monthly",
    },
  ]

  return (
    <div className="bg-white rounded-lg border border-blue-100/20 p-8 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground mb-6">Billing History</h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-blue-100/20">
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Invoice</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Date</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Description</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Amount</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Status</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-b border-blue-100/20 hover:bg-blue-50/50">
                <td className="py-4 px-4 text-sm font-medium text-foreground">{invoice.id}</td>
                <td className="py-4 px-4 text-sm text-muted-foreground">{invoice.date}</td>
                <td className="py-4 px-4 text-sm text-muted-foreground">{invoice.description}</td>
                <td className="py-4 px-4 text-sm font-semibold text-foreground">{invoice.amount}</td>
                <td className="py-4 px-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    {invoice.status}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50 p-1">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50 p-1">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
