"use client"

import { useState, useEffect } from "react"
import { FileText, Download, Printer, X, CheckCircle2, Clock, ShieldCheck } from "lucide-react"
import { downloadCsv } from "@/lib/csv-export"
import { computeProofHash } from "@/lib/proof-hash"

interface Invoice {
  id: string
  orderRef: string
  party: string
  district: string
  items: { name: string; qty: string; unitPrice: number; total: number }[]
  issuedDate: string
  dueDate: string
  status: "Paid" | "Pending" | "Overdue"
}

const INVOICES: Invoice[] = [
  {
    id: "INV-2026-089",
    orderRef: "ORD-2400",
    party: "Beatrice Namukasa Farm",
    district: "Mbale",
    items: [{ name: "Beans (Grade A, 100kg bags)", qty: "3 bags", unitPrice: 180000, total: 540000 }],
    issuedDate: "Dec 24, 2026",
    dueDate: "Dec 27, 2026",
    status: "Paid",
  },
  {
    id: "INV-2026-086",
    orderRef: "ORD-2401",
    party: "John Okello Farm",
    district: "Jinja",
    items: [{ name: "Dry Yellow Maize (100kg bags)", qty: "2 bags", unitPrice: 120000, total: 240000 }],
    issuedDate: "Dec 23, 2026",
    dueDate: "Dec 28, 2026",
    status: "Pending",
  },
  {
    id: "INV-2026-081",
    orderRef: "ORD-2398",
    party: "Sarah Nansubuga Greenhouse",
    district: "Wakiso",
    items: [{ name: "Fresh Red Tomatoes (30kg crates)", qty: "5 crates", unitPrice: 45000, total: 225000 }],
    issuedDate: "Dec 20, 2026",
    dueDate: "Dec 22, 2026",
    status: "Paid",
  },
  {
    id: "INV-2026-077",
    orderRef: "ORD-2395",
    party: "Peter Waiswa Farms",
    district: "Iganga",
    items: [{ name: "Fresh Cassava Tubers (100kg bags)", qty: "5 bags", unitPrice: 100000, total: 500000 }],
    issuedDate: "Dec 18, 2026",
    dueDate: "Dec 21, 2026",
    status: "Paid",
  },
]

function invoiceTotal(inv: Invoice) {
  return inv.items.reduce((sum, i) => sum + i.total, 0)
}

export default function InvoicesPage() {
  const [filter, setFilter] = useState<"All" | "Paid" | "Pending">("All")
  const [selected, setSelected] = useState<Invoice | null>(null)
  const [proofHash, setProofHash] = useState<string>("")

  useEffect(() => {
    if (!selected) {
      queueMicrotask(() => setProofHash(""))
      return
    }
    computeProofHash({
      invoice_id: selected.id,
      order_ref: selected.orderRef,
      party: selected.party,
      district: selected.district,
      total_ugx: invoiceTotal(selected),
      status: selected.status,
      issued_date: selected.issuedDate,
    })
      .then(setProofHash)
      .catch(() => setProofHash(""))
  }, [selected])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const filtered = INVOICES.filter(
    (inv) => filter === "All" || inv.status === filter
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Invoices & Receipts
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Download or print UGX order invoices and payment confirmations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "fieldsignal360-invoices.csv",
                ["Invoice ID", "Order Ref", "Party", "District", "Issued Date", "Due Date", "Total (UGX)", "Status"],
                filtered.map((inv) => [inv.id, inv.orderRef, inv.party, inv.district, inv.issuedDate, inv.dueDate, invoiceTotal(inv), inv.status])
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4E2D9] bg-white hover:bg-[#E6F5EC] text-xs font-bold text-[#063B22] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#118A44]" />
            Export CSV
          </button>
          {(["All", "Paid", "Pending"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filter === tab
                  ? "bg-[#0E7A3D] text-white"
                  : "bg-white border border-[#D4E2D9] text-[#375245] hover:bg-[#E6F5EC]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F7FAF8] border-b border-[#E2EBE5] text-left text-xs uppercase tracking-wider text-[#5A7265]">
                <th className="py-3.5 px-4 font-semibold">Invoice</th>
                <th className="py-3.5 px-4 font-semibold">Supplier / Party</th>
                <th className="py-3.5 px-4 font-semibold">Issued</th>
                <th className="py-3.5 px-4 font-semibold">Total</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-[#EEF4F0] last:border-0 hover:bg-[#FAFCFB]"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#E6F5EC] flex items-center justify-center">
                        <FileText className="w-4 h-4 text-[#0E7A3D]" />
                      </div>
                      <div>
                        <p className="font-bold text-[#063B22]">{inv.id}</p>
                        <p className="text-xs text-[#6B8476]">{inv.orderRef}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#1E3A2C]">{inv.party}</p>
                    <p className="text-xs text-[#6B8476]">{inv.district}</p>
                  </td>
                  <td className="py-3.5 px-4 text-[#5A7265]">{inv.issuedDate}</td>
                  <td className="py-3.5 px-4 font-extrabold text-[#063B22]">
                    UGX {invoiceTotal(inv).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        inv.status === "Paid"
                          ? "bg-[#E6F5EC] text-[#0E7A3D]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {inv.status === "Paid" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelected(inv)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#D4E2D9] hover:bg-[#E6F5EC] text-xs font-semibold text-[#063B22]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Preview
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Invoice Preview Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 shadow-2xl border border-[#DCE8DF] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#E6EFE9] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#118A44]">
                  FieldSignal 360 Invoice
                </p>
                <h3 className="text-xl font-extrabold text-[#063B22] mt-0.5">
                  {selected.id}
                </h3>
                <p className="text-xs text-[#5A7265]">
                  Order {selected.orderRef} • Issued {selected.issuedDate}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close invoice preview"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm space-y-1">
              <p className="text-xs text-[#5A7265]">Supplier / Issued By</p>
              <p className="font-bold text-[#063B22]">{selected.party}</p>
              <p className="text-xs text-[#5A7265]">{selected.district}, Uganda</p>
            </div>

            <div className="rounded-xl border border-[#E2EBE5] overflow-hidden">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-[#F7FAF8] text-left text-[#5A7265]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Item</th>
                    <th className="py-2.5 px-3 font-semibold">Qty</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.items.map((item) => (
                    <tr key={item.name} className="border-t border-[#EEF4F0]">
                      <td className="py-3 px-3 font-medium text-[#063B22]">{item.name}</td>
                      <td className="py-3 px-3 text-[#5A7265]">{item.qty}</td>
                      <td className="py-3 px-3 text-right font-bold text-[#063B22]">
                        UGX {item.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E6EFE9]">
              <span className="text-sm font-semibold text-[#5A7265]">Total Due</span>
              <span className="text-xl font-extrabold text-[#118A44]">
                UGX {invoiceTotal(selected).toLocaleString()}
              </span>
            </div>

            {proofHash && (
              <div className="p-3 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] space-y-1">
                <p className="text-[11px] font-bold text-[#063B22] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#118A44]" />
                  Solana Memo Proof Digest (SHA-256)
                </p>
                <p className="text-[10px] font-mono text-[#4A6557] break-all">
                  {proofHash}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold"
              >
                <Printer className="w-4 h-4" />
                Print Invoice
              </button>
              <button
                onClick={() => setSelected(null)}
                className="px-5 py-2.5 rounded-xl border border-[#D4E2D9] text-sm font-semibold text-[#063B22]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
