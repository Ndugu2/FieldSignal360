"use client"

import { useState, useRef, useEffect } from "react"
import { Search, Send, CheckCheck, Phone, MapPin, ArrowLeft } from "lucide-react"
import { useAppData } from "@/contexts/AppDataContext"

interface MsgItem {
  id: number
  sender: "me" | "them"
  text: string
  time: string
}

interface Thread {
  id: string
  name: string
  role: string
  district: string
  phone: string
  unread: number
  lastTime: string
  initials: string
  color: string
  messages: MsgItem[]
}

const INITIAL_THREADS: Thread[] = [
  {
    id: "t1",
    name: "Mary Wanyama",
    role: "Wholesale Buyer",
    district: "Kampala",
    phone: "+256701765432",
    unread: 2,
    lastTime: "10m ago",
    initials: "MW",
    color: "bg-[#0E7A3D]",
    messages: [
      { id: 1, sender: "them", text: "Hello John, are the 3 bags of red speckled beans still ready for pickup?", time: "09:15 AM" },
      { id: 2, sender: "me", text: "Yes Mary! They are sorted, bagged, and stored dry in Jinja.", time: "09:20 AM" },
      { id: 3, sender: "them", text: "Great. Can we confirm UGX 1,800/kg if my driver arrives tomorrow at 8 AM?", time: "09:32 AM" },
    ],
  },
  {
    id: "t2",
    name: "Kampala Grain Hub",
    role: "Aggregator",
    district: "Kampala",
    phone: "+256772555110",
    unread: 1,
    lastTime: "1h ago",
    initials: "KG",
    color: "bg-emerald-700",
    messages: [
      { id: 1, sender: "them", text: "We placed order ORD-2401 for 2 bags of yellow maize.", time: "08:05 AM" },
      { id: 2, sender: "me", text: "Received! I will share moisture check details before dispatch.", time: "08:18 AM" },
    ],
  },
  {
    id: "t3",
    name: "Beatrice Namukasa",
    role: "Lead Farmer",
    district: "Mbale",
    phone: "+256752884210",
    unread: 0,
    lastTime: "Yesterday",
    initials: "BN",
    color: "bg-teal-700",
    messages: [
      { id: 1, sender: "them", text: "Transport share truck leaves Mbale Thursday morning if you want to co-load.", time: "Yesterday" },
      { id: 2, sender: "me", text: "Thanks Beatrice, let me confirm our bag count by evening.", time: "Yesterday" },
    ],
  },
]

export default function MessagesPage() {
  const { markMessagesRead } = useAppData()
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS)
  const [activeId, setActiveId] = useState<string>("t1")
  const [mobileShowChat, setMobileShowChat] = useState(false)
  const [search, setSearch] = useState("")
  const [draft, setDraft] = useState("")
  const endRef = useRef<HTMLDivElement>(null)

  const activeThread = threads.find((t) => t.id === activeId) || threads[0]

  useEffect(() => {
    markMessagesRead()
  }, [markMessagesRead])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [activeId, activeThread?.messages.length])

  const openThread = (id: string) => {
    setActiveId(id)
    setMobileShowChat(true)
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t))
    )
    markMessagesRead()
  }

  const sendMessage = (text?: string) => {
    const content = (text ?? draft).trim()
    if (!content) return
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeId
          ? {
              ...t,
              lastTime: "Just now",
              messages: [
                ...t.messages,
                { id: Date.now(), sender: "me", text: content, time: now },
              ],
            }
          : t
      )
    )
    setDraft("")
  }

  const filteredThreads = threads.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.district.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
          Messages
        </h1>
        <p className="text-sm text-[#4A6557] mt-1">
          Negotiate prices, confirm harvest readiness, and coordinate pickup directly.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100dvh-210px)] min-h-[460px] max-h-[720px]">
        {/* Conversation List */}
        <div
          className={`${
            mobileShowChat ? "hidden md:flex" : "flex"
          } md:col-span-4 border-b md:border-b-0 md:border-r border-[#E2EBE5] flex-col min-h-0`}
        >
          <div className="p-4 border-b border-[#EEF4F0]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#EEF4F0] overflow-y-auto">
            {filteredThreads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1]
              const isActive = thread.id === activeId
              return (
                <button
                  key={thread.id}
                  onClick={() => openThread(thread.id)}
                  className={`w-full p-4 flex items-start gap-3 text-left transition-colors ${
                    isActive ? "bg-[#E6F5EC]" : "hover:bg-[#F7FAF8]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full ${thread.color} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                  >
                    {thread.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#063B22] truncate">
                        {thread.name}
                      </p>
                      <span className="text-[11px] text-[#6B8476] shrink-0">
                        {thread.lastTime}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#118A44] font-medium">
                      {thread.role} • {thread.district}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-[#5A7265] truncate">
                        {lastMsg?.text}
                      </p>
                      {thread.unread > 0 && (
                        <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {thread.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Chat Pane */}
        <div
          className={`${
            mobileShowChat ? "flex" : "hidden md:flex"
          } md:col-span-8 flex-col min-h-0`}
        >
          {/* Header */}
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E2EBE5] flex items-center justify-between gap-2 bg-white">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                aria-label="Back to contacts"
                className="md:hidden p-1.5 -ml-1 rounded-lg text-[#063B22] hover:bg-[#E6F5EC]"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div
                className={`w-10 h-10 rounded-full ${activeThread.color} text-white text-xs font-bold flex items-center justify-center shrink-0`}
              >
                {activeThread.initials}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#063B22] truncate">{activeThread.name}</p>
                <p className="text-xs text-[#5A7265] flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-[#118A44] shrink-0" />
                  <span className="truncate">{activeThread.role} • {activeThread.district}</span>
                </p>
              </div>
            </div>
            <a
              href={`tel:${activeThread.phone}`}
              className="p-2 rounded-xl border border-[#DCE8DF] text-[#063B22] hover:bg-[#E6F5EC] inline-flex items-center gap-1.5 text-xs font-semibold"
              title={`Call ${activeThread.name} (${activeThread.phone})`}
              aria-label={`Call ${activeThread.name}`}
            >
              <Phone className="w-4 h-4 text-[#118A44]" />
              <span className="hidden sm:inline">Call</span>
            </a>
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-[#FAFCFB]">
            {activeThread.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === "me" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] px-4 py-2.5 rounded-2xl text-sm shadow-xs ${
                    m.sender === "me"
                      ? "bg-[#0E7A3D] text-white rounded-tr-sm"
                      : "bg-white border border-[#E2EBE5] text-[#0B2E1E] rounded-tl-sm"
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  <p
                    className={`mt-1 text-[10px] flex items-center justify-end gap-1 ${
                      m.sender === "me" ? "text-emerald-100" : "text-[#6B8476]"
                    }`}
                  >
                    {m.time}
                    {m.sender === "me" && <CheckCheck className="w-3 h-3" />}
                  </p>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-4 pt-2.5 pb-1 bg-white border-t border-[#EEF4F0] flex gap-2 overflow-x-auto">
            {[
              "Yes, stock is confirmed for tomorrow.",
              "Can we arrange pickup at 8:00 AM?",
              "I accept that price per kg.",
            ].map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 px-3 py-1 rounded-full bg-[#F3F7F4] hover:bg-[#E6F5EC] border border-[#DCE8DF] text-xs font-medium text-[#2A493A]"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage()
            }}
            className="p-4 bg-white flex items-center gap-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeThread.name}...`}
              className="flex-1 h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="w-11 h-11 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-50 text-white flex items-center justify-center shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
