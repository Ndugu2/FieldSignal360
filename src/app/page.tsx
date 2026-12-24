import Link from "next/link"
import {
  ArrowRight,
  Users,
  ShoppingCart,
  BarChart3,
  MapPin,
  Sprout,
  TrendingUp,
  Sparkles,
  CheckCircle2,
} from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { CROP_CATEGORIES_META } from "@/lib/mock-data"

export default function Home() {
  const impactStats = [
    { icon: Sprout, value: "10K+", label: "Farmers" },
    { icon: ShoppingCart, value: "5K+", label: "Buyers" },
    { icon: BarChart3, value: "UGX 2.3B+", label: "Trade Volume" },
    { icon: MapPin, value: "6", label: "Regions" },
  ]

  const platformModules = [
    {
      title: "Agricultural Marketplace",
      description: "Browse verified harvests directly from farmers across Kampala, Jinja, Mbale, and Iganga.",
      href: "/marketplace",
      icon: ShoppingCart,
    },
    {
      title: "Market Intelligence",
      description: "Track live crop prices for maize, beans, and tomatoes with seasonal demand insights.",
      href: "/dashboard/prices",
      icon: TrendingUp,
    },
    {
      title: "AI Agricultural Assistant",
      description: "Get instant guidance on crop demand, pest prevention, planting calendars, and market timing.",
      href: "/dashboard/assistant",
      icon: Sparkles,
    },
  ]

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Hero Section (Screen 1) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4FAF6] via-white to-[#EAF6EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F5EC] border border-[#C6E8D2] text-[#0E7A3D] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                Uganda&apos;s Smart Agro-Trading Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#063B22] leading-[1.08] tracking-tight">
                Connecting Farmers to Better Markets.
              </h1>

              <p className="text-lg text-[#3D594B] leading-relaxed max-w-md">
                Buy, sell and grow with confidence using FieldSignal 360.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white font-semibold text-sm shadow-md shadow-emerald-900/15 transition-all"
                >
                  Find Produce
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/signup?role=farmer"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white hover:bg-[#F3F7F4] text-[#063B22] border border-[#C7DBD0] font-semibold text-sm transition-all"
                >
                  Sell Produce
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-[#4A6557]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  Verified Farmers
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  Live UGX Pricing
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  AI Advisory
                </span>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-7 relative">
              <div className="relative rounded-[28px] overflow-hidden shadow-2xl shadow-emerald-950/15 border-4 border-white aspect-[16/10] bg-[#063B22]">
                <img
                  src="/images/marketplace-banner.jpg"
                  alt="Lush Ugandan agricultural farmland served by FieldSignal 360"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#063B22]/65 via-transparent to-transparent" />

                {/* Floating live price pill */}
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                  <div className="bg-white/95 backdrop-blur rounded-2xl px-4 py-3 shadow-lg border border-white/60">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A7265]">
                      Live Market Highlight
                    </p>
                    <p className="text-sm font-bold text-[#063B22]">
                      Maize: UGX 1,450/kg{" "}
                      <span className="text-[#118A44] ml-1">↑ 8%</span>
                    </p>
                  </div>
                  <div className="bg-[#063B22]/90 backdrop-blur text-white rounded-2xl px-4 py-3 shadow-lg flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-emerald-300" />
                    <div>
                      <p className="text-sm font-bold leading-none">10,000+</p>
                      <p className="text-[11px] text-emerald-200 mt-0.5">Active Growers</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Impact Section (Screen 1) */}
      <section id="impact" className="py-16 bg-white border-y border-[#E6EFE9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#063B22] mb-12">
            Our Impact
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {impactStats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="flex flex-col items-center text-center group">
                  <div className="w-14 h-14 rounded-2xl bg-[#E6F5EC] flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
                    <Icon className="w-7 h-7 text-[#0E7A3D]" />
                  </div>
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#063B22] tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-sm font-medium text-[#5A7265] mt-1">{stat.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Explore All 9 Platform Screens */}
      <section className="py-16 bg-[#F3F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
              Explore All Platform Screens
            </h2>
            <p className="text-[#4A6557] mt-2 text-sm sm:text-base">
              Click any module below to jump directly into the live FieldSignal 360 workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { step: "2", title: "Login / Register", desc: "Split-screen auth with role tabs", href: "/login" },
              { step: "3", title: "Farmer Dashboard", desc: "Sales trend, orders & KPIs", href: "/dashboard" },
              { step: "4", title: "Marketplace", desc: "Filter & order fresh UGX produce", href: "/marketplace" },
              { step: "5", title: "Add Produce", desc: "Publish crop listings & photos", href: "/dashboard/add-product" },
              { step: "6", title: "Buyer Dashboard", desc: "Track orders & total spent", href: "/dashboard/buyer" },
              { step: "7", title: "Market Intelligence", desc: "Price trends & top crops donut", href: "/dashboard/prices" },
              { step: "8", title: "AI Assistant", desc: "Seasonal demand & agronomy chat", href: "/dashboard/assistant" },
              { step: "9", title: "NGO & Admin", desc: "Uganda map, impact & management", href: "/dashboard/ngo" },
            ].map((screen) => (
              <Link
                key={screen.href}
                href={screen.href}
                className="bg-white rounded-2xl p-5 border border-[#E2EBE5] shadow-sm hover:shadow-md hover:border-[#118A44] transition-all group flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="w-7 h-7 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-extrabold flex items-center justify-center">
                    {screen.step}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#118A44] group-hover:translate-x-1 transition-transform" />
                </div>
                <h3 className="text-sm font-bold text-[#063B22] group-hover:text-[#118A44]">
                  {screen.title}
                </h3>
                <p className="text-xs text-[#5A7265] mt-1">{screen.desc}</p>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {platformModules.map((mod) => {
              const Icon = mod.icon
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="bg-white rounded-2xl p-6 border border-[#E2EBE5] shadow-sm hover:shadow-md hover:border-[#B6DEC5] transition-all group flex flex-col"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#E6F5EC] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-[#0E7A3D]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#063B22] mb-2 group-hover:text-[#118A44] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-[#4A6557] leading-relaxed flex-1">
                    {mod.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#118A44]">
                    Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Six-Category Eastern Uganda Classification */}
      <section className="py-16 bg-white border-t border-[#E6EFE9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
                Six Agricultural Market Categories
              </h2>
              <p className="text-[#4A6557] text-sm mt-1.5 max-w-2xl">
                Structured for Eastern Uganda&apos;s crop portfolio — starting with high-priority food crops and expanding into cash and industrial markets.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#118A44] hover:text-[#063B22]"
            >
              Browse All Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CROP_CATEGORIES_META.map((cat) => (
              <Link
                key={cat.id}
                href={`/marketplace?category=${cat.id}`}
                className="bg-white rounded-2xl overflow-hidden border border-[#E2EBE5] shadow-sm hover:shadow-md hover:border-[#118A44] transition-all flex flex-col group"
              >
                <div className="relative h-36 overflow-hidden bg-[#F2F6F3]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
                      cat.priority === "High priority"
                        ? "bg-[#E6F5EC] text-[#0E7A3D]"
                        : "bg-indigo-100 text-indigo-800"
                    }`}
                  >
                    {cat.priority}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-extrabold text-[#063B22] group-hover:text-[#118A44] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#118A44] mt-1">
                    {cat.crops.join(", ")}
                  </p>
                  <p className="text-xs text-[#4A6557] mt-2 leading-relaxed flex-1">
                    {cat.marketSegment}
                  </p>
                  <p className="text-[11px] text-[#5A7265] mt-3 pt-3 border-t border-[#EEF4F0]">
                    Hubs: {cat.easternHubs.join(" • ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Produce Strip */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
                Fresh Harvests Today
              </h2>
              <p className="text-[#4A6557] text-sm mt-1">
                Direct farm-gate prices updated daily across six regions.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#118A44] hover:text-[#063B22]"
            >
              View All Produce <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { name: "Tomatoes", price: "UGX 1,500/kg", district: "Kampala", img: "/images/tomatoes.jpg" },
              { name: "Maize", price: "UGX 1,200/kg", district: "Jinja", img: "/images/maize.jpg" },
              { name: "Beans", price: "UGX 1,800/kg", district: "Mbale", img: "/images/beans.jpg" },
              { name: "Cassava", price: "UGX 1,000/kg", district: "Iganga", img: "/images/cassava.jpg" },
            ].map((item) => (
              <Link
                key={item.name}
                href="/marketplace"
                className="bg-white rounded-2xl overflow-hidden border border-[#E2EBE5] shadow-sm hover:shadow-md transition-all group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F2F6F3]">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[#063B22]">{item.name}</h3>
                  <p className="text-sm font-bold text-[#118A44] mt-0.5">{item.price}</p>
                  <p className="text-xs text-[#5A7265] mt-1">{item.district}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
