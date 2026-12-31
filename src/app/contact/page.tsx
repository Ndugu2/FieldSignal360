import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#118A44]">Contact</p>
            <h1 className="text-4xl font-extrabold text-[#063B22] mt-3">Talk to FieldSignal 360.</h1>
            <p className="text-[#5A7265] mt-3">Questions about marketplace access, dashboards, partnerships, or support.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            <Link href="mailto:support@fieldsignal360.com" className="bg-white rounded-2xl border border-[#E2EBE5] p-6 hover:border-[#118A44] transition-colors">
              <Mail className="w-7 h-7 text-[#118A44]" />
              <h2 className="font-extrabold text-[#063B22] mt-4">Email</h2>
              <p className="text-sm text-[#5A7265] mt-2">support@fieldsignal360.com</p>
            </Link>
            <Link href="tel:+256700123456" className="bg-white rounded-2xl border border-[#E2EBE5] p-6 hover:border-[#118A44] transition-colors">
              <Phone className="w-7 h-7 text-[#118A44]" />
              <h2 className="font-extrabold text-[#063B22] mt-4">Phone</h2>
              <p className="text-sm text-[#5A7265] mt-2">+256 700 123 456</p>
            </Link>
            <div className="bg-white rounded-2xl border border-[#E2EBE5] p-6">
              <MapPin className="w-7 h-7 text-[#118A44]" />
              <h2 className="font-extrabold text-[#063B22] mt-4">Location</h2>
              <p className="text-sm text-[#5A7265] mt-2">Kampala, Uganda</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
