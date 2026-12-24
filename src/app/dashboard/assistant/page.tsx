"use client"

import { useState, useRef, useEffect } from "react"
import { Send, CheckCircle2, Sprout } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface ChatMessage {
  id: number
  role: "user" | "assistant"
  content: string
  insights?: string[]
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: "user",
    content: "Which crops have high demand this season?",
  },
  {
    id: 2,
    role: "assistant",
    content:
      "This season, maize and beans have the highest demand in Eastern Uganda, with prices up 8–12% compared to last season.",
    insights: [
      "Maize: UGX 1,450/kg (+8%)",
      "Beans: UGX 1,800/kg (+6%)",
    ],
  },
]

const QUICK_PROMPTS = [
  "Best time to sell maize in Jinja?",
  "How to prevent tomato blight?",
  "Compare Kampala vs Mbale bean prices",
  "Fertilizer tips for cassava",
]

function buildReply(query: string): { content: string; insights: string[] } {
  const q = query.toLowerCase()
  if (q.includes("tomato") || q.includes("blight")) {
    return {
      content:
        "For healthy tomatoes during humid weeks, space plants 45–60 cm apart for airflow and avoid overhead evening watering to reduce fungal blight.",
      insights: [
        "Tomatoes avg price: UGX 1,200–1,500/kg (+5%)",
        "Early morning drip watering lowers leaf disease risk",
      ],
    }
  }
  if (q.includes("bean")) {
    return {
      content:
        "Beans are trading strongest in Mbale and Kampala right now due to institutional and wholesale restocking. Clean, dry sorting adds a premium.",
      insights: [
        "Mbale wholesale: UGX 1,850/kg",
        "Kampala wholesale: UGX 1,800/kg (+6%)",
      ],
    }
  }
  if (q.includes("maize") || q.includes("jinja") || q.includes("sell")) {
    return {
      content:
        "Maize prices in Jinja and Kampala have climbed steadily over the last 6 weeks. Holding dry grain under 13% moisture positions you for peak prices.",
      insights: [
        "Jinja price: UGX 1,380/kg | Kampala: UGX 1,450/kg",
        "Demand forecast remains High through next month",
      ],
    }
  }
  if (q.includes("cassava")) {
    return {
      content:
        "Cassava thrives in well-drained sandy loam soils. Keep plots weed-free during the first 12 weeks and harvest mature tubers for starch processors in Busoga.",
      insights: [
        "Iganga farm-gate price: UGX 1,000/kg",
        "Processing demand rising +3% this quarter",
      ],
    }
  }
  return {
    content:
      "Based on current FieldSignal 360 market signals, maize and beans lead demand across Eastern and Central Uganda. Keep moisture levels low and compare district prices before booking transport.",
    insights: [
      "Maize: UGX 1,450/kg (+8%)",
      "Beans: UGX 1,800/kg (+6%)",
    ],
  }
}

export default function AIAssistantPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  const sendMessage = (text?: string) => {
    const query = (text ?? input).trim()
    if (!query || isTyping) return

    const userMsg: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: query,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsTyping(true)

    setTimeout(() => {
      const reply = buildReply(query)
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: reply.content,
          insights: reply.insights,
        },
      ])
      setIsTyping(false)
    }, 650)
  }

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "JO"

  return (
    <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm flex flex-col min-h-[calc(100vh-140px)] overflow-hidden">
      {/* Header (Screen 8) */}
      <div className="px-6 py-5 border-b border-[#E6EFE9]">
        <h1 className="text-2xl font-extrabold text-[#063B22]">
          AI Agricultural Assistant
        </h1>
        <p className="text-sm text-[#5A7265] mt-0.5">
          Ask anything about farming and markets...
        </p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto bg-[#FAFCFB]">
        {messages.map((msg) =>
          msg.role === "user" ? (
            <div key={msg.id} className="flex items-start justify-end gap-3">
              <div className="max-w-[78%] rounded-2xl rounded-tr-sm bg-[#DDF5E6] border border-[#C1E9D0] px-4 py-3 text-sm font-medium text-[#063B22] shadow-xs">
                {msg.content}
              </div>
              <div className="w-9 h-9 rounded-full bg-[#063B22] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#E6F5EC] border border-[#B8DEC6] flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5 text-[#0E7A3D]" />
              </div>
              <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-[#EFF7F2] border border-[#D4E9DC] px-5 py-4 text-sm text-[#163425] space-y-3 shadow-xs">
                <p className="leading-relaxed">{msg.content}</p>
                {msg.insights && msg.insights.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-[#063B22]">
                      Related insights:
                    </p>
                    {msg.insights.map((ins) => (
                      <div
                        key={ins}
                        className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#1E3A2C]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#118A44] shrink-0" />
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#E6F5EC] border border-[#B8DEC6] flex items-center justify-center">
              <Sprout className="w-5 h-5 text-[#0E7A3D]" />
            </div>
            <div className="bg-[#EFF7F2] border border-[#D4E9DC] rounded-2xl px-4 py-3 flex gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#118A44] animate-bounce" />
              <span
                className="w-2 h-2 rounded-full bg-[#118A44] animate-bounce"
                style={{ animationDelay: "0.12s" }}
              />
              <span
                className="w-2 h-2 rounded-full bg-[#118A44] animate-bounce"
                style={{ animationDelay: "0.24s" }}
              />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-5 pt-3 pb-1 bg-white border-t border-[#EEF4F0] flex gap-2 overflow-x-auto">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => sendMessage(prompt)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-[#F3F7F4] hover:bg-[#E6F5EC] border border-[#DCE8DF] text-xs font-medium text-[#2A493A] hover:text-[#063B22] transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage()
        }}
        className="p-4 bg-white flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question here..."
          className="flex-1 h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
        />
        <button
          type="submit"
          disabled={isTyping || !input.trim()}
          className="w-11 h-11 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-sm transition-colors"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}
