import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Navigate } from 'react-router-dom'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle,
  TrendingDown,
  Wrench,
  DollarSign
} from 'lucide-react'
import SidebarLayout from '@/components/common/SidebarLayout'
import { useAuthStore } from '@/store/authStore'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

interface BookingItem {
  id: number
  category: string
  issue: string
  status: string
  scheduled_time: string
  payment_amount: number
}

export default function ProDashboard() {
  const { user } = useAuthStore()
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)

  const earningsData = [
    { day: 'Mon', income: 1200 },
    { day: 'Tue', income: 2450 },
    { day: 'Wed', income: 900 },
    { day: 'Thu', income: 3100 },
    { day: 'Fri', income: 1800 },
    { day: 'Sat', income: 4200 },
    { day: 'Sun', income: 2800 }
  ]

  const fetchBookings = () => {
    axios.get(`${API_BASE}/api/bookings`)
      .then(res => setBookings(res.data))
      .catch(err => console.error("Error fetching pro bookings:", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleUpdateStatus = (id: number, nextStatus: string) => {
    axios.post(`${API_BASE}/api/bookings/${id}/review`, {
      rating: 5.0,
      comment: "Marked complete by pro dashboard trigger."
    })
    .then(() => fetchBookings())
    .catch(err => console.error(err))
  }

  const totalEarnings = earningsData.reduce((acc, d) => acc + d.income, 0)
  const activeJobs = bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled')

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-6xl">
        
        {/* Page Header */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Professional Portal</span>
          <h1 className="font-luxury text-3xl font-black text-black">TECHNICIAN CONSOLE</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            Manage dispatch bookings, calendar scheduling, and track payout earnings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Earnings & Stats Panel */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Earnings Chart */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-border/40 pb-3">
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">Weekly Earnings</p>
                  <p className="text-2xl font-serif font-black mt-1">₹{totalEarnings.toLocaleString()}</p>
                </div>
                <span className="text-[9px] bg-black text-white px-3 py-1.5 font-bold flex items-center gap-1 uppercase tracking-wider">
                  <TrendingUp className="w-3 h-3" /> +15.4% vs Last Week
                </span>
              </div>

              <div className="h-44 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={earningsData}>
                    <XAxis dataKey="day" stroke="#9ca3af" fontSize={9} />
                    <YAxis stroke="#9ca3af" fontSize={9} />
                    <Tooltip />
                    <Area type="monotone" dataKey="income" name="Income (₹)" stroke="#111111" fill="rgba(0,0,0,0.06)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bookings dispatcher feed */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">Assigned Dispatches</h3>
              
              {loading ? (
                <div className="flex justify-center p-6">
                  <div className="w-5 h-5 border-2 border-muted border-t-black rounded-full animate-spin"></div>
                </div>
              ) : activeJobs.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {activeJobs.map((b) => (
                    <div key={b.id} className="p-4 bg-[#FAF9F6] border border-border/60 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-black/30 transition">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-xs uppercase tracking-wider capitalize">{b.category} Repair #{b.id}</h4>
                          <span className="text-[8px] bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wider">
                            {b.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1 leading-normal max-w-md">
                          Details: {b.issue || "No description provided."}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-1 mt-1.5">
                          <Clock className="w-3 h-3" /> Scheduled: {b.scheduled_time}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'completed')}
                          className="bg-black text-white font-bold text-[10px] uppercase tracking-wider py-2.5 px-5 hover:bg-gray-900 transition"
                        >
                          Complete Fix
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 text-muted-foreground border border-dashed border-border/60 flex flex-col items-center">
                  <Wrench className="w-8 h-8 mb-2 opacity-30" />
                  <p className="font-bold text-xs uppercase tracking-wider">No active service dispatches</p>
                  <p className="text-[10px] mt-0.5">Toggle to Client Portal in top menu to submit a booking match.</p>
                </div>
              )}
            </div>

          </div>

          {/* Technician Profile Details sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Pro Profile details Card */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-5">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">My Professional Bio</h3>
              
              <div className="flex gap-4 items-center pb-4 border-b border-border/40">
                <div className="w-10 h-10 bg-muted/60 flex items-center justify-center text-black shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider">{user.displayName}</h4>
                  <span className="text-[8px] bg-black text-white px-2 py-0.5 font-bold flex items-center gap-1 mt-1 max-w-max uppercase tracking-wider">
                    <ShieldCheck className="w-3 h-3" /> Skill Verified
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3.5 text-xs text-muted-foreground font-semibold">
                <div className="flex justify-between">
                  <span>Rating Score</span>
                  <span className="text-black font-bold flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-black text-black" /> 4.95
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/40 pt-2">
                  <span>Total Repairs</span>
                  <span className="text-black font-bold">142 dispatches</span>
                </div>
                <div className="flex justify-between border-t border-border/40 pt-2">
                  <span>Hourly Rate</span>
                  <span className="text-black font-bold">₹500 / Hr</span>
                </div>
              </div>
            </div>

            {/* Certifications queue */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">Verifications Checklist</h3>
              <div className="flex flex-col gap-3 text-xs font-semibold text-muted-foreground">
                <div className="flex items-center gap-2 p-3 bg-[#FAF9F6] border border-border/60">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Police Clearance Check
                </div>
                <div className="flex items-center gap-2 p-3 bg-[#FAF9F6] border border-border/60">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Electrician State License
                </div>
                <div className="flex items-center gap-2 p-3 bg-[#FAF9F6] border border-border/60">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Plumbing ISO Standard Cert
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </SidebarLayout>
  )
}
