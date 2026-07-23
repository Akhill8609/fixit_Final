import React from 'react'
import SidebarLayout from '@/components/common/SidebarLayout'
import { useAuthStore } from '@/store/authStore'
import { ShieldCheck, Star, CheckCircle, Wrench } from 'lucide-react'

const SKILLS = ['Plumbing', 'Electrical', 'HVAC', 'Handyman']

const CERTIFICATIONS = [
  'Police Clearance Check',
  'Electrician State License',
  'Plumbing ISO Standard Cert'
]

export default function TechnicianProfile() {
  const { user } = useAuthStore()

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-4xl">

        {/* Page Header */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Professional Portal</span>
          <h1 className="font-luxury text-3xl font-black text-foreground">MY PROFESSIONAL PROFILE</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            Manage your skills, certifications, and professional standing on the platform.
          </p>
        </div>

        {/* User Card */}
        <div className="bg-card border border-border/60 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex gap-4 items-center">
            <div className="w-14 h-14 bg-muted/60 flex items-center justify-center text-foreground shrink-0">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">{user?.displayName || 'Technician'}</h2>
              <p className="text-[10px] text-muted-foreground mt-0.5">{user?.email || 'tech@fixit.com'}</p>
              <span className="text-[8px] bg-foreground text-background px-2 py-0.5 font-bold flex items-center gap-1 mt-1.5 max-w-max uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" /> Skill Verified
              </span>
            </div>
          </div>
          <span className="text-[8px] uppercase font-bold tracking-[0.2em] bg-foreground text-background px-3 py-1.5 capitalize">
            Technician
          </span>
        </div>

        {/* Rating & Stats */}
        <div className="bg-card border border-border/60 p-6 flex flex-col gap-5">
          <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">Performance Stats</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-muted-foreground font-semibold">
            <div className="flex flex-col gap-1 border-t sm:border-t-0 sm:border-l border-border/40 pt-3 sm:pt-0 sm:pl-4 first:border-0 first:pl-0 first:pt-0">
              <span>Rating Score</span>
              <span className="text-foreground font-bold flex items-center gap-0.5 text-sm">
                <Star className="w-3.5 h-3.5 fill-accent text-accent" /> 4.95
              </span>
            </div>
            <div className="flex flex-col gap-1 border-t sm:border-t-0 sm:border-l border-border/40 pt-3 sm:pt-0 sm:pl-4">
              <span>Total Repairs</span>
              <span className="text-foreground font-bold text-sm">142 dispatches</span>
            </div>
            <div className="flex flex-col gap-1 border-t sm:border-t-0 sm:border-l border-border/40 pt-3 sm:pt-0 sm:pl-4">
              <span>Hourly Rate</span>
              <span className="text-foreground font-bold text-sm">₹500 / Hr</span>
            </div>
          </div>
        </div>

        {/* Skills / Service Categories */}
        <div className="flex flex-col gap-4 border-t border-border/40 pt-8">
          <h3 className="font-luxury text-sm font-black tracking-widest">Skills & Service Categories</h3>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map((skill) => (
              <span
                key={skill}
                className="text-[8px] font-bold uppercase tracking-wider bg-muted border border-border/60 px-3 py-1.5 text-muted-foreground"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div className="bg-card border border-border/60 p-6 flex flex-col gap-4">
          <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">Verifications Checklist</h3>
          <div className="flex flex-col gap-3 text-xs font-semibold text-muted-foreground">
            {CERTIFICATIONS.map((cert) => (
              <div key={cert} className="flex items-center gap-2 p-3 bg-muted border border-border/60">
                <CheckCircle className="w-4 h-4 text-green-600" /> {cert}
              </div>
            ))}
          </div>
        </div>

      </div>
    </SidebarLayout>
  )
}
