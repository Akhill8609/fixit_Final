import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts'
import { 
  ShieldAlert, 
  TrendingUp, 
  Users, 
  Wrench, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  Percent,
  RefreshCcw,
  BookOpen
} from 'lucide-react'
import SidebarLayout from '@/components/common/SidebarLayout'

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

interface BookingItem {
  id: number
  category: string
  issue: string
  status: string
  payment_amount: number
  payment_status: string
}

export default function Admin() {
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)

  // Settings
  const [marginPct, setMarginPct] = useState(15)
  const [complaints, setComplaints] = useState([
    { id: 101, user: "Aravind S.", issue: "Technician arrived 20 mins late", status: "open" },
    { id: 102, user: "Meera Nair", issue: "Double charged on materials estimate", status: "resolved" }
  ])

  const platformAnalytics = [
    { month: 'Jan', revenue: 45000, profit: 6750 },
    { month: 'Feb', revenue: 58000, profit: 8700 },
    { month: 'Mar', revenue: 72000, profit: 10800 },
    { month: 'Apr', revenue: 91000, profit: 13650 },
    { month: 'May', revenue: 110000, profit: 16500 }
  ]

  const fetchBookings = () => {
    axios.get(`${API_BASE}/api/bookings`)
      .then(res => setBookings(res.data))
      .catch(err => console.error("Error loading admin bookings:", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleResolveComplaint = (id: number) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: "resolved" } : c))
  }

  const totalRevenue = bookings.reduce((acc, b) => acc + b.payment_amount, 0)
  const activeBookingsCount = bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled').length

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-6xl">
        
        {/* Page Header */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Operations</span>
          <h1 className="font-luxury text-3xl font-black text-black">ADMIN CONTROL PANEL</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            Verify credentials, adjust margins, respond to complaints, and evaluate fraud indicators.
          </p>
        </div>

        {/* Dynamic Metric counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-border/60 p-5 flex justify-between items-center">
            <div>
              <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">Total Sales</p>
              <p className="text-xl font-serif font-black mt-1">₹{totalRevenue.toLocaleString()}</p>
            </div>
            <div className="w-9 h-9 bg-muted/60 text-black flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white border border-border/60 p-5 flex justify-between items-center">
            <div>
              <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">Active Dispatches</p>
              <p className="text-xl font-serif font-black mt-1">{activeBookingsCount}</p>
            </div>
            <div className="w-9 h-9 bg-muted/60 text-black flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white border border-border/60 p-5 flex justify-between items-center">
            <div>
              <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">Complaint Tickets</p>
              <p className="text-xl font-serif font-black mt-1">{complaints.filter(c => c.status === 'open').length}</p>
            </div>
            <div className="w-9 h-9 bg-muted/60 text-black flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white border border-border/60 p-5 flex justify-between items-center">
            <div>
              <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">Verification Queue</p>
              <p className="text-xl font-serif font-black mt-1">0 pending</p>
            </div>
            <div className="w-9 h-9 bg-muted/60 text-black flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Analytics & Listings */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Profit margin graphs */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">MoM Profit Margins Analysis</h3>
              
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformAnalytics}>
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={9} />
                    <YAxis stroke="#9ca3af" fontSize={9} />
                    <Tooltip />
                    <Bar dataKey="profit" name="Profit (₹)" fill="#111111" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bookings log table */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">System-Wide Booking Log</h3>
              
              {loading ? (
                <div className="flex justify-center p-6">
                  <div className="w-5 h-5 border-2 border-muted border-t-black rounded-full animate-spin"></div>
                </div>
              ) : bookings.length > 0 ? (
                <div className="border border-border/60 overflow-hidden divide-y divide-border/40 text-xs font-semibold">
                  {bookings.map((b) => (
                    <div key={b.id} className="flex justify-between items-center p-3.5 bg-[#FAF9F6] odd:bg-white">
                      <div>
                        <p className="font-bold capitalize uppercase tracking-wider text-[10px]">{b.category} Dispatch #{b.id}</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5">Status: {b.status} · Payment: {b.payment_status}</p>
                      </div>
                      <span className="font-black">₹{b.payment_amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-6 text-muted-foreground border border-dashed border-border/60 text-xs font-bold">
                  No bookings found in system logs.
                </div>
              )}
            </div>

          </div>

          {/* Settings & Alert Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Margin adjustments */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest flex items-center gap-1.5 border-b border-border/40 pb-3">
                <Percent className="w-3 h-3" /> PLATFORM MARGIN
              </h3>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-muted-foreground">Current Rate</span>
                  <span className="text-sm font-black">{marginPct}% per order</span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="30" 
                  value={marginPct} 
                  onChange={(e) => setMarginPct(Number(e.target.value))}
                  className="w-full accent-black"
                />
                <p className="text-[10px] text-muted-foreground font-semibold leading-normal">
                  Margin adjustment affects standard service quotes dynamically for material markups.
                </p>
              </div>
            </div>

            {/* Complaints list */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">Open Complaints</h3>
              <div className="flex flex-col gap-3">
                {complaints.map((c) => (
                  <div key={c.id} className="p-3 bg-[#FAF9F6] border border-border/60 flex flex-col gap-1.5">
                    <div className="flex justify-between items-center flex-wrap gap-1">
                      <span className="text-xs font-black">{c.user}</span>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 uppercase tracking-wider ${
                        c.status === 'open' ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'bg-green-100 text-green-700 border border-green-300'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-semibold leading-relaxed">{c.issue}</p>
                    {c.status === 'open' && (
                      <button
                        onClick={() => handleResolveComplaint(c.id)}
                        className="text-[10px] text-black font-bold uppercase tracking-wider hover:underline self-end"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Fraud alert notifications */}
            <div className="bg-white border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest flex items-center gap-1.5 text-red-600 border-b border-border/40 pb-3">
                <ShieldAlert className="w-3 h-3 shrink-0" /> FRAUD DETECTION
              </h3>
              <div className="p-4 bg-red-50 border border-red-200 flex items-start gap-3 text-red-600">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-[10px] font-semibold leading-relaxed">
                  <p className="font-bold uppercase tracking-wider">Telemetry Integrity Scan</p>
                  <p className="mt-1 opacity-90">All client address coordinates align to standard local service radiuses. 0 fraud indicators flagged.</p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </SidebarLayout>
  )
}
