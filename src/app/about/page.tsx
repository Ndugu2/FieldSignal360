import Link from "next/link"
import { ArrowRight, BarChart3, MapPin, ShoppingCart, Sprout } from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-[#F4FAF6] via-white to-[#EAF6EE] py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#118A44]">
              About FieldSignal 360
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#063B22] mt-4">
              Better markets begin with better signals.
            </h1>
            <p className="text-lg text-[#4A6557] max-w-3xl mx-auto mt-5 leading-relaxed">
              FieldSignal 360 connects Eastern Uganda farmers, buyers, NGOs, and administrators
              through live market intelligence, direct produce discovery, and role-based tools.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-5">
            {[
              { icon: Sprout, title: "For farmers", text: "Publish produce, monitor market prices, manage farms and reach verified buyers." },
              { icon: ShoppingCart, title: "For buyers", text: "Discover fresh produce, compare UGX prices, save listings and place orders." },
              { icon: BarChart3, title: "For the ecosystem", text: "Use intelligence, program insights and administration tools across the value chain." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#E2EBE5] bg-[#F7FAF8] p-6">
                <item.icon className="w-8 h-8 text-[#118A44]" />
                <h2 className="text-lg font-extrabold text-[#063B22] mt-4">{item.title}</h2>
                <p className="text-sm text-[#5A7265] mt-2 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16 bg-[#063B22] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-7">
            <div>
              <MapPin className="w-8 h-8 text-emerald-300" />
              <h2 className="text-3xl font-extrabold mt-4">Built for Eastern Uganda.</h2>
              <p className="text-emerald-100/80 mt-3 max-w-2xl">
                Six crop categories, UGX pricing, priority districts, and role-based workflows
                designed around the region&apos;s agricultural markets.
              </p>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#063B22] font-bold">
              Explore Marketplace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
