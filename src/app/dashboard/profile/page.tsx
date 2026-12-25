"use client"

import { useState, useEffect } from "react"
import { User, CheckCircle2, Loader2, Award, Briefcase } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

export default function ProfilePage() {
  const { user, token } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const [profile, setProfile] = useState({
    business_name: "",
    years_of_experience: "",
    farming_methods: "",
    certifications: "",
    bio: "",
    profile_image_url: "",
  })

  const isFarmer = user?.role === "farmer"

  useEffect(() => {
    if (!token) return
    const fetchProfile = async () => {
      setIsLoading(true)
      try {
        const endpoint = isFarmer ? "/api/farmers" : "/api/buyers"
        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
          const p = data.data[0]
          setProfile({
            business_name: p.business_name || "",
            years_of_experience: p.years_of_experience?.toString() || "",
            farming_methods: p.farming_methods || "",
            certifications: p.certifications || "",
            bio: p.bio || "",
            profile_image_url: p.profile_image_url || "",
          })
        }
      } catch {
        // fallback to empty
      } finally {
        setIsLoading(false)
      }
    }
    fetchProfile()
  }, [token, isFarmer])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    setIsSaving(true)

    try {
      const endpoint = isFarmer ? "/api/farmers" : "/api/buyers"
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const body = isFarmer
        ? {
            business_name: profile.business_name,
            years_of_experience: profile.years_of_experience ? Number(profile.years_of_experience) : undefined,
            farming_methods: profile.farming_methods,
            certifications: profile.certifications,
            bio: profile.bio,
            profile_image_url: profile.profile_image_url,
          }
        : {
            business_name: profile.business_name,
            business_type: "wholesaler",
            company_size: profile.certifications, // reuse field for now
            preferred_categories: profile.farming_methods,
            bio: profile.bio,
            profile_image_url: profile.profile_image_url,
          }

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      })

      const data = await res.json()
      if (data?.success) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        setError(data.error || "Failed to save profile")
      }
    } catch {
      setError("Failed to save profile")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#118A44] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
          {isFarmer ? "Farmer Profile" : "Buyer Profile"}
        </h1>
        <p className="text-sm text-[#4A6557] mt-1">
          Manage your {isFarmer ? "farm business details, certifications, and bio" : "business information and preferences"}.
        </p>
      </div>

      {success && (
        <div className="px-4 py-3 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-[#063B22] text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#118A44]" />
          Profile saved successfully.
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EEF4F0]">
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              {isFarmer ? <Award className="w-4 h-4 text-[#0E7A3D]" /> : <Briefcase className="w-4 h-4 text-[#0E7A3D]" />}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#063B22]">Business Information</h2>
              <p className="text-xs text-[#5A7265]">Details visible to verified trading partners</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1">
              {isFarmer ? "Farm / Business Name" : "Business Name"}
            </label>
            <input
              value={profile.business_name}
              onChange={(e) => setProfile({ ...profile, business_name: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          {isFarmer && (
            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Years of Experience</label>
              <input
                type="number"
                min="0"
                value={profile.years_of_experience}
                onChange={(e) => setProfile({ ...profile, years_of_experience: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1">
              {isFarmer ? "Farming Methods" : "Company Size"}
            </label>
            <input
              value={profile.farming_methods}
              onChange={(e) => setProfile({ ...profile, farming_methods: e.target.value })}
              placeholder={isFarmer ? "e.g., Organic, Regenerative, Mixed" : "e.g., Small, Medium, Large"}
              className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1">
              {isFarmer ? "Certifications" : "Preferred Categories"}
            </label>
            <input
              value={profile.certifications}
              onChange={(e) => setProfile({ ...profile, certifications: e.target.value })}
              placeholder={isFarmer ? "e.g., Organic Certified, Fair Trade" : "e.g., Cereals, Legumes, Fruits"}
              className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1">Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Tell partners about your operation..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#063B22] mb-1">Profile Image URL</label>
            <input
              value={profile.profile_image_url}
              onChange={(e) => setProfile({ ...profile, profile_image_url: e.target.value })}
              placeholder="https://..."
              className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" disabled={isSaving} className="px-7 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm disabled:opacity-60">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin inline" /> : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  )
}
