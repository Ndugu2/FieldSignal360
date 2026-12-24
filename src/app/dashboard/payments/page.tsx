"use client"

import { useState } from "react"
import {
  Wallet,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Smartphone,
  Building2,
} from "lucide-react"

interface PayoutRecord {
  id: string
  reference: string
  method: string
  amount: number
  date: string
  status: "Completed" | "Processing"
}

const INITIAL_TX: PayoutRecord[] = [
  { id: "PAY-4021", reference: "Beans (3 bags) • Mary Wanyama", method: "MTN MoMo (••456)", amount: 540000, date: "Dec 24, 2026", status: "Completed" },
  { id: "PAY-4019", reference: "Maize (2 bags) • Kampala Grain Hub", method: "Airtel Money (••812)", amount: 240000, date: "Dec 23, 2026", status: "Processing" },
  { id: "PAY-4015", reference: "Cassava (5 bags) • Busoga Foods Ltd", method: "Stanbic Bank (••301)", amount: 500000, date: "Dec 21, 2026", status: "Completed" },
  { id: "PAY-4010", reference: "Tomatoes (8 crates) • Fresh Table", method: "MTN MoMo (••456)", amount: 360000, date: "Dec 18, 2026", status: "Completed" },
]

export default function PaymentsPage() {
  const [balance, setBalance] = useState(1450000)
  const [transactions, setTransactions] = useState<PayoutRecord[]>(INITIAL_TX)
  const [withdrawAmount, setWithdrawAmount] = useState("250000")
  const [method, setMethod] = useState("MTN MoMo (••456)")
  const [notice, setNotice] = useState("")

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(withdrawAmount)
    if (!amt || amt <= 0 || amt > balance) {
      setNotice("Enter a valid payout amount within your available balance.")
      return
    }
    setBalance((b) => b - amt)
    setTransactions((prev) => [
      {
        id: `PAY-${Math.floor(4022 + Math.random() * 80)}`,
        reference: "Farmer Payout Withdrawal",
        method,
        amount: amt,
        date: "Just now",
        status: "Processing",
      },
      ...prev,
    ])
    setNotice(`Withdrawal request of UGX ${amt.toLocaleString()} sent to ${method}.`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
          Payments & Payouts
        </h1>
        <p className="text-sm text-[#4A6557] mt-1">
          Manage your FieldSignal 360 wallet, Mobile Money payouts, and transaction ledger.
        </p>
      </div>

      {/* Wallet KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#063B22] text-white rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">
            Available Balance
          </p>
          <p className="text-3xl font-extrabold mt-2 tracking-tight">
            UGX {balance.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-200/90 mt-2 flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5" />
            Ready for instant Mobile Money payout
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6">
          <p className="text-xs font-semibold text-[#5A7265]">Total Earned (Season)</p>
          <p className="text-3xl font-extrabold text-[#063B22] mt-2">UGX 4,800,000</p>
          <p className="text-xs font-bold text-[#118A44] mt-2 inline-flex items-center gap-0.5">
            <ArrowUpRight className="w-3.5 h-3.5" /> +12% vs last season
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6">
          <p className="text-xs font-semibold text-[#5A7265]">Pending Escrow</p>
          <p className="text-3xl font-extrabold text-[#063B22] mt-2">UGX 240,000</p>
          <p className="text-xs text-[#5A7265] mt-2">Released automatically on delivery</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Request Payout */}
        <form
          onSubmit={handleWithdraw}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-[#063B22]">Request Payout</h2>

          {notice && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#E6F5EC] border border-[#B8E2C7] text-xs font-medium text-[#063B22]">
              {notice}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1.5">
              Payout Destination
            </label>
            <div className="space-y-2">
              {[
                { label: "MTN MoMo (••456)", icon: Smartphone },
                { label: "Airtel Money (••812)", icon: Smartphone },
                { label: "Stanbic Bank (••301)", icon: Building2 },
              ].map((m) => {
                const Icon = m.icon
                return (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setMethod(m.label)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                      method === m.label
                        ? "border-[#118A44] bg-[#E6F5EC] text-[#063B22]"
                        : "border-[#DCE8DF] bg-[#FAFDFB] text-[#375245] hover:bg-[#F3F7F4]"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#0E7A3D]" />
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1.5">
              Amount (UGX)
            </label>
            <input
              type="number"
              min="1000"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            Withdraw Funds
          </button>
        </form>

        {/* Ledger */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">
            Transaction History
          </h2>
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#063B22] truncate">{tx.reference}</p>
                  <p className="text-xs text-[#5A7265]">
                    {tx.id} • {tx.method} • {tx.date}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-[#063B22]">
                    UGX {tx.amount.toLocaleString()}
                  </p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      tx.status === "Completed"
                        ? "bg-[#E6F5EC] text-[#0E7A3D]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {tx.status === "Completed" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
