import React, { useState } from 'react'
import { MapPin, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import SidebarLayout from '@/components/common/SidebarLayout'

const JOBS_DATA = [
  {
    id: 1,
    type: 'Tap Repair',
    description: 'Kitchen tap leaking from base',
    address: 'Phase 3B2, Sector 60, Mohali, Punjab',
    price: '₹350-450',
    rating: 4.8,
    status: 'Urgent'
  },
  {
    id: 2,
    type: 'Geyser Installation',
    description: '25L electric geyser installation with mounting',
    address: 'Phase 7, Sector 61, Mohali, Punjab',
    price: '₹1,200-1,500',
    rating: 4.5,
    status: 'Normal'
  },
  {
    id: 3,
    type: 'Geyser Not Working',
    description: 'Geyser not heating water - needs diagnosis and repair',
    address: 'Phase 5, Sector 59, Mohali, Punjab',
    price: '₹600-800',
    rating: 4.9,
    status: 'Urgent'
  },
  {
    id: 4,
    type: 'RO Purifier Maintenance',
    description: 'RO not giving water - filter replacement needed',
    address: 'Phase 11, Sector 65, Mohali, Punjab',
    price: '₹800-1,000',
    rating: 4.6,
    status: 'Normal'
  },
  {
    id: 5,
    type: 'Geyser Repair',
    description: 'Geyser temperature control not working',
    address: 'Sector 70, Mohali, Punjab',
    price: '₹500-700',
    rating: 4.7,
    status: 'Normal'
  },
  {
    id: 6,
    type: 'Pipe Leakage',
    description: 'Water pipe leaking in bathroom wall',
    address: 'Phase 9, Sector 63, Mohali, Punjab',
    price: '₹1,500-2,000',
    rating: 4.4,
    status: 'Urgent'
  }
]

export default function AvailableJobs() {
  const { t } = useTranslation()
  const [acceptedJobs, setAcceptedJobs] = useState<number[]>([])
  const [declinedJobs, setDeclinedJobs] = useState<number[]>([])

  const handleAccept = (id: number) => {
    setAcceptedJobs(prev => [...prev, id])
  }

  const handleDecline = (id: number) => {
    setDeclinedJobs(prev => [...prev, id])
  }

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Discover Work</span>
          <h1 className="font-luxury text-3xl font-black text-foreground">{t('tech.jobs.title')}</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            {t('tech.jobs.subtitle')}
          </p>
        </div>

        {/* Filter / Sort options */}
        <div className="flex justify-between items-center px-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{JOBS_DATA.length - acceptedJobs.length - declinedJobs.length} Jobs Found</span>
          <div className="flex gap-4 text-xs font-bold text-muted-foreground">
            <button className="hover:text-primary transition uppercase tracking-widest">Distance</button>
            <button className="hover:text-primary transition uppercase tracking-widest">Price</button>
            <button className="hover:text-primary transition uppercase tracking-widest">Urgency</button>
          </div>
        </div>

        {/* Jobs List */}
        <div className="flex flex-col gap-4">
          {JOBS_DATA.map((job) => {
            const isAccepted = acceptedJobs.includes(job.id)
            const isDeclined = declinedJobs.includes(job.id)
            return (
              <div 
                key={job.id} 
                className={`bg-card border border-border/60 p-5 flex flex-col md:flex-row gap-6 md:items-center justify-between hover:shadow-lg transition-shadow ${isAccepted || isDeclined ? 'opacity-50 grayscale' : ''}`}
              >
                {/* Left Section: Type, Title, Location */}
                <div className="flex-1 flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="bg-muted px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground border border-border/40">
                      {job.type}
                    </span>
                    {job.status === 'Urgent' && (
                      <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-destructive bg-destructive/10 px-2 py-1">
                        <AlertCircle className="w-3 h-3" /> {t('tech.jobs.urgent')}
                      </span>
                    )}
                  </div>
                  <p className="font-serif text-lg font-bold leading-snug text-foreground">{job.description}</p>
                  <div className="flex items-center gap-2 text-muted-foreground mt-1">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-medium leading-relaxed">{job.address}</span>
                  </div>
                </div>

                {/* Middle Section: Price */}
                <div className="flex items-center md:px-8 md:border-x border-border/40 md:min-w-[160px]">
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{t('tech.jobs.est_price')}</span>
                    <span className="font-serif font-black text-lg text-foreground mt-0.5">{job.price}</span>
                  </div>
                </div>

                {/* Right Section: Actions */}
                <div className="flex gap-2 md:min-w-[240px] flex-col sm:flex-row w-full md:w-auto mt-4 md:mt-0">
                  {isAccepted ? (
                    <button disabled className="w-full py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 bg-muted text-muted-foreground border border-border cursor-not-allowed">
                      <CheckCircle2 className="w-4 h-4" /> {t('tech.jobs.accepted')}
                    </button>
                  ) : isDeclined ? (
                    <button disabled className="w-full py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 bg-muted text-muted-foreground border border-border cursor-not-allowed">
                      <XCircle className="w-4 h-4" /> {t('tech.jobs.declined')}
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleDecline(job.id)}
                        className="flex-1 py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors border border-border/60 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                      >
                        {t('tech.jobs.decline_job')}
                      </button>
                      <button 
                        onClick={() => handleAccept(job.id)}
                        className="flex-1 py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors bg-foreground text-background hover:bg-primary"
                      >
                        {t('tech.jobs.accept_job')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {JOBS_DATA.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-sm font-bold uppercase tracking-widest">No jobs available at the moment</p>
          </div>
        )}

      </div>
    </SidebarLayout>
  )
}
