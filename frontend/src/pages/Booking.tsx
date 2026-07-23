import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { Navigate, useSearchParams, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { 
  Building, 
  Wrench, 
  Flashlight, 
  Wind, 
  Hammer, 
  Calendar, 
  Clock, 
  Star, 
  ShieldCheck, 
  MapPin,
  ChevronRight,
  Info,
  CreditCard,
  CheckCircle,
  AlertTriangle,
  X,
  Compass,
  ArrowRight,
  User,
  Heart
} from 'lucide-react'
import SidebarLayout from '@/components/common/SidebarLayout'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Create custom icons for Leaflet
const driverIcon = L.divIcon({
  className: 'custom-driver-icon',
  html: `<div class="flex flex-col items-center gap-1 z-10 w-24 -ml-8"><div class="w-8 h-8 bg-black rounded-full border border-white flex items-center justify-center shadow-2xl text-white"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4.5 h-4.5 animate-spin" style="animation-duration: 4s;"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg></div><span class="bg-black text-white text-[8px] font-bold px-1.5 py-0.5 rounded-none uppercase tracking-wider shadow">Ramesh (Pro)</span></div>`
});

const propertyIcon = L.divIcon({
  className: 'custom-property-icon',
  html: `<div class="flex flex-col items-center gap-1 z-10 w-24 -ml-8 mt-4"><div class="w-3 h-3 bg-red-600 rounded-full animate-ping absolute"></div><div class="w-3.5 h-3.5 bg-red-600 rounded-full border-2 border-white flex items-center justify-center shadow-lg"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-2 h-2 text-white"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div><span class="bg-black text-white text-[8px] font-bold px-1.5 py-0.5 rounded-none uppercase tracking-wider shadow">Property</span></div>`
});
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

interface Technician {
  id: number
  name: string
  skills: string
  experience_years: number
  certifications: string
  rating: number
  reviews_count: number
  hourly_rate: number
  is_verified: boolean
  latitude: number
  longitude: number
  status: string
}

interface BookingDetails {
  id: number
  status: string
  latitude: number
  longitude: number
  payment_status: string
  payment_amount: number
  category: string
  scheduled_time: string
}

export default function Booking() {
  const { user } = useAuthStore()
  const [searchParams] = useSearchParams()
  const queryCategory = searchParams.get('category') || 'plumbing'
  const queryLabor = searchParams.get('labor')
  const queryMaterial = searchParams.get('material')
  const queryIssue = searchParams.get('issue') || ''

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [propertyId, setPropertyId] = useState('')
  const [category, setCategory] = useState(queryCategory)
  const [issue, setIssue] = useState(queryIssue)
  const [scheduleType, setScheduleType] = useState<'instant' | 'scheduled'>('instant')
  const [scheduledTime, setScheduledTime] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // AI Diagnosis session state linkage
  const [diagnosisImage, setDiagnosisImage] = useState<string | null>(null)
  const [sessionLabor, setSessionLabor] = useState<number | null>(null)
  const [sessionMaterial, setSessionMaterial] = useState<number | null>(null)

  useEffect(() => {
    const saved = sessionStorage.getItem('activeDiagnosis')
    let currentCategory = category
    if (saved) {
      try {
        const data = JSON.parse(saved)
        if (data.issue) setIssue(data.issue)
        if (data.category && queryCategory === 'plumbing') {
          currentCategory = data.category.toLowerCase()
          setCategory(currentCategory)
        }
        if (data.image) setDiagnosisImage(data.image)
        if (data.labor) setSessionLabor(data.labor)
        if (data.material) setSessionMaterial(data.material)
      } catch (e) {}
    }

    if (searchParams.get('autoMatch') === 'true') {
      setLoading(true)
      axios.get(`${API_BASE}/api/bookings/technicians`, {
        params: { category: currentCategory }
      }).then(res => {
        if (res.data.length > 0) {
          setTechnicians(res.data)
          setSelectedTech(res.data[0])
          setStep(2)
        }
      }).catch(err => {
        console.error(err)
      }).finally(() => {
        setLoading(false)
      })
    }
  }, [queryCategory, searchParams])

  // Technician list & selection
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [selectedTech, setSelectedTech] = useState<Technician | null>(null)

  // Payment sandbox
  const [couponCode, setCouponCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)

  // Booking response & live tracking
  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [techCoordinates, setTechCoordinates] = useState<{lat: number, lng: number} | null>(null)
  const [eta, setEta] = useState<number | null>(null)
  const [trackingIntervalId, setTrackingIntervalId] = useState<NodeJS.Timeout | null>(null)

  // Auto-detect location to match header
  const [detectedLocation, setDetectedLocation] = useState('Detecting...')

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
            const data = await res.json()
            const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state_district || 'Unknown'
            const state = data.address?.state || ''
            const stateCode = state.slice(0, 2).toUpperCase()
            setDetectedLocation(`${city}, ${stateCode}`)
          } catch {
            setDetectedLocation('Bangalore, KA')
          }
        },
        () => setDetectedLocation('Bangalore, KA'),
        { timeout: 5000 }
      )
    } else {
      setDetectedLocation('Bangalore, KA')
    }
  }, [])

  // Preset default property ID on load
  useEffect(() => {
    if (user && user.properties && user.properties.length > 0) {
      setPropertyId(user.properties[0].id)
    }
  }, [user])

  // Material & Labor pricing matrix — use AI diagnosis values from URL if available
  const getPricingMatrix = useCallback(() => {
    const finalLabor = queryLabor ? parseInt(queryLabor, 10) : sessionLabor;
    const finalMaterial = queryMaterial ? parseInt(queryMaterial, 10) : sessionMaterial;

    if (finalLabor || finalMaterial) {
      return {
        labor: finalLabor || 800,
        materials: finalMaterial || 400
      }
    }
    switch(category) {
      case 'electrical': return { labor: 1200, materials: 450 }
      case 'hvac': return { labor: 1800, materials: 800 }
      case 'handyman': return { labor: 900, materials: 350 }
      default: return { labor: 1600, materials: 750 }
    }
  }, [category, queryLabor, queryMaterial, sessionLabor, sessionMaterial])

  const priceMatrix = getPricingMatrix()
  const laborEstimate = priceMatrix.labor
  const materialEstimate = priceMatrix.materials
  const subTotal = laborEstimate + materialEstimate
  const finalTotal = Math.max(0, subTotal - discount)

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === 'SAVE10') {
      setDiscount(Math.round(subTotal * 0.10))
      setError(null)
    } else {
      setDiscount(0)
      setError("Invalid discount code.")
    }
  }

  const handleFindPros = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${API_BASE}/api/bookings/technicians`, {
        params: { category }
      })
      if (res.data.length > 0) {
        setTechnicians(res.data)
        setSelectedTech(res.data[0]) // Select first matched technician
        setStep(2)
      } else {
        setError(`No active ${category} professionals found in your area.`)
      }
    } catch (err: any) {
      setError("Failed to query technician registry.")
    } finally {
      setLoading(false)
    }
  }

  const handleProcessMockPayment = async () => {
    setPaymentLoading(true)
    try {
      const payload = {
        property_id: propertyId || null,
        category,
        issue_description: issue,
        scheduled_time: scheduleType === 'instant' ? new Date().toISOString() : scheduledTime,
        technician_id: selectedTech?.id,
        payment_amount: finalTotal
      }

      const res = await axios.post(`${API_BASE}/api/bookings/create`, payload)
      setBooking(res.data)
      setShowPaymentModal(false)
      setStep(3)
      initiateLiveTracking(res.data.id)
    } catch (err: any) {
      setError("Transaction rejected. Please verify sandbox balances.")
    } finally {
      setPaymentLoading(false)
    }
  }

  const initiateLiveTracking = (bookingId: number) => {
    if (trackingIntervalId) clearInterval(trackingIntervalId)

    const interval = setInterval(() => {
      axios.get(`${API_BASE}/api/bookings/${bookingId}/tracking`)
      .then(res => {
        setTechCoordinates({ lat: res.data.latitude, lng: res.data.longitude })
        setEta(res.data.eta_minutes)
        if (res.data.status === 'completed' || res.data.eta_minutes <= 0) {
          clearInterval(interval)
        }
      })
      .catch(err => console.error(err))
    }, 4000)

    setTrackingIntervalId(interval)
  }

  const handleCancelBooking = () => {
    if (!booking) return
    axios.post(`${API_BASE}/api/bookings/${booking.id}/cancel`)
    .then(() => {
      if (trackingIntervalId) clearInterval(trackingIntervalId)
      setStep(1)
      setBooking(null)
      setIssue('')
    })
    .catch(err => console.error(err))
  }

  const handleCompleteRepair = () => {
    if (!booking) return
    axios.post(`${API_BASE}/api/bookings/${booking.id}/review`, {
      rating: 5.0,
      comment: "Excellent repair service!"
    })
    .then(() => {
      setStep(1)
      setBooking(null)
      setIssue('')
    })
    .catch(err => console.error(err))
  }

  // Cleanup tracking intervals
  useEffect(() => {
    return () => {
      if (trackingIntervalId) clearInterval(trackingIntervalId)
    }
  }, [trackingIntervalId])

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-6xl">
        
        {/* Luxury Page Header */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Precision Booking</span>
          <h1 className="font-luxury text-3xl font-black text-black">THE SERVICE DESK</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            Configure repair parameters, match certified domestic specialists, and inspect live dispatches.
          </p>
        </div>

        {/* Step Indicator (Minimalist) */}
        <div className="flex items-center justify-center gap-6 md:gap-12 py-2 border-b border-border/20 text-[10px] font-bold tracking-[0.15em] uppercase">
          <span className={step === 1 ? "text-primary border-b-2 border-primary pb-2" : "text-muted-foreground"}>
            01 / Configure Service
          </span>
          <span className={step === 2 ? "text-primary border-b-2 border-primary pb-2" : "text-muted-foreground"}>
            02 / Pro Selector
          </span>
          <span className={step === 3 ? "text-primary border-b-2 border-primary pb-2" : "text-muted-foreground"}>
            03 / Live Tracking
          </span>
        </div>

        {/* Two-Column split screen layout across all steps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Panel: Active forms / matches / maps */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* ── STEP 1: CONFIGURATION ── */}
            {step === 1 && (
              <div className="bg-white border border-border/60 p-6 rounded-none flex flex-col gap-6">
                <h3 className="font-luxury text-xs font-black tracking-widest border-b border-border/40 pb-3">Define Service Parameters</h3>
                
                <div className="flex flex-col gap-5">
                  {/* Auto-detected Service Location */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#111111] uppercase tracking-[0.15em]">Service Location</label>
                    <div className="w-full border border-border/60 bg-muted/30 rounded-none p-3 text-xs font-semibold flex items-center gap-2 text-foreground">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{detectedLocation}</span>
                      <span className="text-[9px] text-muted-foreground ml-auto uppercase tracking-wider">Auto-detected</span>
                    </div>
                  </div>

                  {/* Service Category Squares */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#111111] uppercase tracking-[0.15em]">Select Category</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setCategory('plumbing')}
                        className={`p-4 rounded-none border text-left flex items-center justify-between font-bold text-xs transition duration-200 ${
                          category === 'plumbing' ? 'border-black bg-muted/40 text-black' : 'border-border/60 bg-white text-muted-foreground hover:border-black/50'
                        }`}
                      >
                        <span className="uppercase tracking-wider">Plumbing</span>
                        <Wrench className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategory('electrical')}
                        className={`p-4 rounded-none border text-left flex items-center justify-between font-bold text-xs transition duration-200 ${
                          category === 'electrical' ? 'border-black bg-muted/40 text-black' : 'border-border/60 bg-white text-muted-foreground hover:border-black/50'
                        }`}
                      >
                        <span className="uppercase tracking-wider">Electrical</span>
                        <Flashlight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategory('hvac')}
                        className={`p-4 rounded-none border text-left flex items-center justify-between font-bold text-xs transition duration-200 ${
                          category === 'hvac' ? 'border-black bg-muted/40 text-black' : 'border-border/60 bg-white text-muted-foreground hover:border-black/50'
                        }`}
                      >
                        <span className="uppercase tracking-wider">AC & HVAC</span>
                        <Wind className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategory('handyman')}
                        className={`p-4 rounded-none border text-left flex items-center justify-between font-bold text-xs transition duration-200 ${
                          category === 'handyman' ? 'border-black bg-muted/40 text-black' : 'border-border/60 bg-white text-muted-foreground hover:border-black/50'
                        }`}
                      >
                        <span className="uppercase tracking-wider">Carpentry</span>
                        <Hammer className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Describe Issue */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#111111] uppercase tracking-[0.15em]">Issue details</label>
                    <textarea
                      value={issue}
                      onChange={(e) => setIssue(e.target.value)}
                      placeholder="Specify the issue details (e.g. pipe leaks, switch issues, fan replacement...)"
                      className="w-full border border-border bg-white rounded-none p-3 text-xs resize-none h-24 focus:outline-none focus:border-black font-semibold"
                    />
                    {diagnosisImage && (
                      <div className="mt-1 flex gap-3 p-3 bg-[#FAF9F6] border border-border/60 items-center">
                        <img src={diagnosisImage} alt="Diagnosis" className="w-12 h-12 object-cover border border-border/60" />
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-primary">AI Diagnosis Context Linked</span>
                          <span className="text-xs font-semibold text-muted-foreground mt-0.5">Technicians will review this image and your diagnosis.</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Schedule */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-[#111111] uppercase tracking-[0.15em]">Schedule Coordinates</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setScheduleType('instant')}
                        className={`flex-1 p-3 rounded-none border font-bold text-[10px] tracking-wider uppercase transition ${
                          scheduleType === 'instant' ? 'bg-black text-white border-black' : 'bg-white border-border hover:bg-muted'
                        }`}
                      >
                        Instant Match
                      </button>
                      <button
                        type="button"
                        onClick={() => setScheduleType('scheduled')}
                        className={`flex-1 p-3 rounded-none border font-bold text-[10px] tracking-wider uppercase transition ${
                          scheduleType === 'scheduled' ? 'bg-black text-white border-black' : 'bg-white border-border hover:bg-muted'
                        }`}
                      >
                        Schedule Later
                      </button>
                    </div>

                    {scheduleType === 'scheduled' && (
                      <input
                        type="datetime-local"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="border border-border bg-white rounded-none p-3 text-xs font-bold focus:outline-none focus:border-black mt-2"
                      />
                    )}
                  </div>

                  {error && (
                    <div className="p-3 bg-red-500/5 border border-red-500/10 text-red-500 rounded-none text-xs font-semibold">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleFindPros}
                    disabled={loading}
                    className="w-full bg-black text-white hover:bg-transparent hover:text-black border border-black font-bold text-[10px] tracking-[0.2em] uppercase py-4 px-6 rounded-none transition duration-300 disabled:opacity-40 flex items-center justify-center gap-2 mt-2"
                  >
                    {loading ? "Matching..." : "FIND TECHNICAL MATCHES"} <ArrowRight className="w-4 h-4" />
                  </button>

                </div>
              </div>
            )}

            {/* ── STEP 2: PRO SELECTOR ── */}
            {step === 2 && selectedTech && (
              <div className="bg-white border border-border/60 p-6 rounded-none flex flex-col gap-6">
                <h3 className="font-luxury text-xs font-black tracking-widest border-b border-border/40 pb-3">Matched Professional</h3>

                <div className="flex gap-4 items-start pb-5 border-b border-border">
                  <div className="w-12 h-12 bg-primary/10 rounded-none flex items-center justify-center text-primary shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-luxury text-sm font-black tracking-wider text-black">{selectedTech.name}</h4>
                      {selectedTech.is_verified && (
                        <span className="text-[8px] bg-green-500/10 text-green-600 border border-green-500/25 px-2 py-0.5 rounded-none font-bold uppercase tracking-wider flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> Skill Verified
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Skills Category: {selectedTech.skills}</p>
                    
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs font-bold flex items-center gap-1">
                        <Star className="w-4 h-4 fill-primary text-primary" /> {selectedTech.rating} ({selectedTech.reviews_count} reviews)
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        Experience: {selectedTech.experience_years} Years
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <h4 className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#111111]">Background & Certifications</h4>
                  <div className="p-4 bg-muted/40 border border-border/60 rounded-none text-xs font-semibold text-[#333333] leading-relaxed">
                    <p>✓ Verified: {selectedTech.certifications || 'Certified Domestic Tradesperson'}</p>
                    <p className="mt-1">✓ Radius Status: Currently active within address coordinate parameters.</p>
                  </div>
                </div>

                {/* Checkout Summary Details inside form */}
                <div className="border-t border-border/40 pt-4 flex flex-col gap-4">
                  <h4 className="font-luxury text-xs font-black tracking-widest border-b border-border/40 pb-2">Order Checkout</h4>
                  
                  <div className="flex flex-col gap-2 text-xs font-semibold text-[#444444]">
                    <div className="flex justify-between">
                      <span>Estimated Labor (1.5 Hrs)</span>
                      <span className="text-foreground font-bold">₹{laborEstimate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Standard Materials</span>
                      <span className="text-foreground font-bold">₹{materialEstimate}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-green-600 font-bold">
                        <span>Coupon Discount</span>
                        <span>-₹{discount}</span>
                      </div>
                    )}
                    <div className="border-t border-border/30 my-1 pt-2.5 flex justify-between text-sm font-black text-foreground">
                      <span>Grand Total</span>
                      <span className="text-primary text-lg">₹{finalTotal}</span>
                    </div>
                  </div>

                  {/* Coupon Area */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ENTER PROMO CODE (e.g. SAVE10)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="border border-border/60 rounded-none p-3 text-[10px] font-bold uppercase tracking-wider bg-white focus:outline-none flex-1 focus:border-black"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="bg-black text-white hover:bg-transparent hover:text-black border border-black font-bold text-[9px] tracking-wider uppercase px-4 py-3 rounded-none transition"
                    >
                      Apply
                    </button>
                  </div>

                  <button
                    onClick={handleProcessMockPayment}
                    disabled={paymentLoading}
                    className="w-full bg-black text-white hover:bg-transparent hover:text-black border border-black font-bold text-[10px] tracking-[0.2em] uppercase py-4.5 px-6 rounded-none transition duration-300 disabled:opacity-50 flex justify-center items-center"
                  >
                    {paymentLoading ? "PROCESSING..." : "BOOK NOW"}
                  </button>
                </div>

                <button
                  onClick={() => setStep(1)}
                  className="text-[9px] font-bold text-muted-foreground hover:text-black transition uppercase tracking-wider self-start"
                >
                  ← Modify service requirements
                </button>
              </div>
            )}

            {/* ── STEP 3: LIVE DISPATCH TRACKING ── */}
            {step === 3 && booking && (
              <div className="bg-white border border-border/60 p-6 rounded-none flex flex-col gap-6">
                <div className="border-b border-border/40 pb-5 flex flex-wrap gap-4 justify-between items-center">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Active Dispatch Coordinates</span>
                    <h3 className="font-luxury text-lg font-black tracking-wider text-black mt-0.5">TRACKING TECHNICIAN</h3>
                  </div>

                  {eta !== null && (
                    <div className="bg-primary/10 border border-primary/20 px-4 py-2 text-center rounded-none shrink-0">
                      <p className="text-[9px] uppercase font-bold text-primary tracking-wider">Estimated ETA</p>
                      <p className="text-xl font-serif font-black text-primary">{eta} Mins</p>
                    </div>
                  )}
                </div>

                {/* Real World Map Sandbox Visualizer */}
                <div className="relative h-64 border border-border/60 rounded-none z-0">
                  <MapContainer center={[12.9716, 77.5946]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }} zoomControl={false} scrollWheelZoom={false} doubleClickZoom={false} touchZoom={false}>
                    <TileLayer
                      url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                      attribution='&copy; OpenStreetMap &copy; CARTO'
                    />
                    <Marker position={[12.9716, 77.5946]} icon={propertyIcon} />
                    {techCoordinates && (
                      <Marker position={[techCoordinates.lat, techCoordinates.lng]} icon={driverIcon} />
                    )}
                  </MapContainer>
                  {/* Map Controls */}
                  <span className="absolute bottom-2 left-2 text-[9px] uppercase font-bold tracking-wider text-muted-foreground bg-white/80 px-2 py-0.5 border border-border z-[1000]">
                    Live GPS Active
                  </span>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="p-4 bg-muted/40 border border-border/60 rounded-none text-xs font-semibold leading-relaxed text-muted-foreground">
                    <p className="text-black uppercase font-bold text-[10px] tracking-wider mb-1">Dispatch Pipeline Status</p>
                    <p>✓ Order Index: #{booking.id}</p>
                    <p>✓ Payment Sandbox: SUCCESSFUL (₹{booking.payment_amount})</p>
                    <p>✓ Route State: Technician Ramesh is in route. Live vector calculations update coordinates periodically.</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleCancelBooking}
                      className="flex-1 border border-border hover:bg-muted font-bold text-[9px] tracking-widest uppercase py-3.5 px-6 rounded-none transition"
                    >
                      Cancel Dispatch
                    </button>
                    <button
                      onClick={handleCompleteRepair}
                      className="flex-1 bg-black text-white hover:bg-transparent hover:text-black border border-black font-bold text-[9px] tracking-widest uppercase py-3.5 px-6 rounded-none transition"
                    >
                      Simulate Repair Done
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Right Panel: Curated Campaign Video Loop (Gucci Style Visual Space) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Visual campaign box with active video loop */}
            <div className="relative h-[340px] md:h-[480px] bg-[#eae4da] border border-border/60 overflow-hidden flex flex-col justify-end p-6 text-white shadow-xl">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover z-0 opacity-75"
              >
                <source src="/Home_service_professionals_in_mo…_202607212149.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-black/25 z-0" />
              
              <div className="relative z-10 flex flex-col gap-2">
                <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-white/95">FIXIT CONCIERGE</span>
                <h4 className="font-luxury text-lg font-black tracking-wider text-white">THE CRAFT OF REPAIR</h4>
                <p className="text-[10px] text-white/85 leading-relaxed font-semibold">
                  Our vetted domestic specialists utilize ISO-certified training pipelines to carry out precision restoration.
                </p>
              </div>
            </div>

            {/* Guaranteed Support Checklist below visual space */}
            <div className="bg-white border border-border/60 p-5 rounded-none flex flex-col gap-4">
              <h4 className="text-[10px] font-bold text-black uppercase tracking-[0.15em] border-b border-border/40 pb-2">
                Guaranteed Support
              </h4>
              <div className="flex flex-col gap-3.5 text-xs text-muted-foreground font-semibold">
                <div className="flex gap-3">
                  <ShieldCheck className="w-5 h-5 text-black shrink-0" />
                  <p>₹10,000 damage protection insurance coverage included on every booking order.</p>
                </div>
                <div className="flex gap-3">
                  <Star className="w-5 h-5 text-black shrink-0" />
                  <p>Highest-rated local professionals matched dynamically based on verified skills scores.</p>
                </div>
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-black shrink-0" />
                  <p>Cancel or reschedule bookings freely up to 2 hours before the technician dispatches.</p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* ── SANDBOX RAZORPAY PAYMENT DRAWER MODAL ── */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setShowPaymentModal(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white border border-border/60 rounded-none w-full max-w-md p-6 overflow-hidden text-foreground shadow-2xl z-10"
            >
              <div className="flex justify-between items-center pb-4 border-b border-border/40">
                <div>
                  <span className="text-[8px] bg-amber-500/10 text-amber-600 border border-amber-500/25 px-2 py-0.5 rounded-none font-bold uppercase tracking-wider">
                    Razorpay Sandbox
                  </span>
                  <h3 className="font-luxury text-sm font-black tracking-widest text-black mt-1">SECURE TRANSACTION</h3>
                </div>
                <button 
                  onClick={() => setShowPaymentModal(false)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-black transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 flex flex-col gap-4 text-xs font-semibold text-muted-foreground">
                <div className="flex justify-between items-center bg-muted/30 p-3 border border-border/60 rounded-none">
                  <span>Grand Total Payable</span>
                  <span className="text-lg font-serif font-black text-black">₹{finalTotal}</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-black uppercase tracking-wider">Dummy Card Number</label>
                  <input
                    type="text"
                    defaultValue="4111 2222 3333 4444"
                    disabled
                    className="border border-border/60 rounded-none p-3 text-xs bg-muted/40 text-muted-foreground font-bold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      defaultValue="12/29"
                      disabled
                      className="border border-border/60 rounded-none p-3 text-xs bg-muted/40 text-muted-foreground font-bold focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider">CVV Code</label>
                    <input
                      type="password"
                      defaultValue="123"
                      disabled
                      className="border border-border/60 rounded-none p-3 text-xs bg-muted/40 text-muted-foreground font-bold focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/5 border border-red-500/10 text-red-500 rounded-none text-xs">
                    {error}
                  </div>
                )}
              </div>

              <div className="flex gap-2 border-t border-border/40 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 border border-border/80 hover:bg-muted font-bold text-[9px] tracking-wider uppercase py-3.5 px-6 rounded-none transition"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleProcessMockPayment}
                  disabled={paymentLoading}
                  className="flex-1 bg-black text-white hover:bg-transparent hover:text-black border border-black font-bold text-[9px] tracking-widest uppercase py-3.5 px-6 rounded-none transition duration-300 disabled:opacity-50"
                >
                  {paymentLoading ? "Authorizing..." : "PAY & DISPATCH"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </SidebarLayout>
  )
}
