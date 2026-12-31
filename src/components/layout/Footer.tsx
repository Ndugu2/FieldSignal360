import Link from "next/link"
import { Mail, Phone, MapPin } from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"

export default function Footer() {
  return (
    <footer className="bg-[#063B22] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="text-emerald-100/80 text-sm leading-relaxed">
              Connecting farmers directly to better markets across Uganda with real-time pricing intelligence and AI advisory.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Platform</h3>
            <ul className="space-y-2.5 text-emerald-100/80 text-sm">
              <li><Link href="/marketplace" className="hover:text-white transition-colors">Marketplace</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Farmer Dashboard</Link></li>
              <li><Link href="/dashboard/buyer" className="hover:text-white transition-colors">Buyer Dashboard</Link></li>
              <li><Link href="/dashboard/prices" className="hover:text-white transition-colors">Market Intelligence</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About FieldSignal 360</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Ecosystem</h3>
            <ul className="space-y-2.5 text-emerald-100/80 text-sm">
              <li><Link href="/dashboard/assistant" className="hover:text-white transition-colors">AI Assistant</Link></li>
              <li><Link href="/dashboard/ngo" className="hover:text-white transition-colors">NGO Programs</Link></li>
              <li><Link href="/dashboard/admin" className="hover:text-white transition-colors">Admin Portal</Link></li>
              <li><Link href="/signup" className="hover:text-white transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3 text-emerald-100/80 text-sm">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Kampala, Uganda</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-300 shrink-0" />
                <Link href="/contact" className="hover:text-white transition-colors">support@fieldsignal360.com</Link>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                <Link href="/contact" className="hover:text-white transition-colors">+256 700 123 456</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-emerald-800/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-emerald-100/70 text-xs">
          <p>&copy; 2026 FieldSignal 360. All rights reserved.</p>
          <p>Empowering East African Agriculture</p>
        </div>
      </div>
    </footer>
  )
}
