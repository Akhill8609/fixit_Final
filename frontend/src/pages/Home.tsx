import React, { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import Navbar from "../components/common/Navbar"
import Footer from "../components/common/Footer"
import { ThreeDPhotoCarousel } from "@/components/ui/3d-carousel"
import { 
  Search, 
  MapPin, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  ChevronRight, 
  User, 
  Menu, 
  ShoppingBag 
} from "lucide-react"

export default function Home() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [detectedLocation, setDetectedLocation] = useState('Detecting...')
  const [locationLoading, setLocationLoading] = useState(true)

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
          } finally {
            setLocationLoading(false)
          }
        },
        () => {
          setDetectedLocation('Bangalore, KA')
          setLocationLoading(false)
        },
        { timeout: 5000 }
      )
    } else {
      setDetectedLocation('Bangalore, KA')
      setLocationLoading(false)
    }
  }, [])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const query = searchQuery.toLowerCase()
    if (query.includes('plumb') || query.includes('leak') || query.includes('pipe') || query.includes('tap')) {
      navigate('/booking?category=plumbing')
    } else if (query.includes('elect') || query.includes('wire') || query.includes('switch') || query.includes('socket')) {
      navigate('/booking?category=electrical')
    } else if (query.includes('ac') || query.includes('air') || query.includes('hvac') || query.includes('cool')) {
      navigate('/booking?category=hvac')
    } else if (query.includes('carp') || query.includes('wood') || query.includes('mount') || query.includes('lock')) {
      navigate('/booking?category=handyman')
    } else if (query.includes('diagn') || query.includes('scan')) {
      navigate('/diagnose')
    } else {
      navigate('/booking')
    }
  }

  return (
    <div className="bg-[#FAF9F6] text-[#111111] min-h-screen font-sans">
      
      {/* ── LUXURY BRAND HEADER (Gucci Style) ── */}
      <header className="border-b border-border/40 bg-[#FAF9F6] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left: Utilities */}
          <div className="flex items-center gap-4 text-xs font-semibold tracking-widest uppercase">
            <div className="flex items-center gap-1 text-[#111111]">
              <MapPin className="w-3.5 h-3.5" />
              {locationLoading ? (
                <span className="animate-pulse">Detecting...</span>
              ) : (
                <span>{detectedLocation}</span>
              )}
            </div>
          </div>

          {/* Center Logo */}
          <div className="absolute left-1/2 -translate-x-1/2 text-center">
            <Link to="/" className="font-luxury text-2xl md:text-3xl tracking-[0.25em] font-black text-black">
              FIXIT
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4">
            <Link to="/profile" className="hover:text-primary transition" title="Profile">
              <User className="w-4.5 h-4.5 text-black" />
            </Link>
            <Link to="/booking" className="hover:text-primary transition" title="Services Bag">
              <ShoppingBag className="w-4.5 h-4.5 text-black" />
            </Link>
          </div>
        </div>

        {/* Center Navigation Links */}
        <nav className="border-t border-border/30 bg-[#FAF9F6]">
          <div className="max-w-4xl mx-auto px-6 py-2.5 flex justify-center gap-8 md:gap-12 text-[10px] font-bold tracking-[0.2em] uppercase text-black">
            <Link to="/diagnose" className="hover:text-primary transition">AI Diagnostics</Link>
            <Link to="/booking" className="hover:text-primary transition">Book Services</Link>
            <Link to="/home-health" className="hover:text-primary transition">Home Health</Link>
            <Link to="/settings" className="hover:text-primary transition">Subscribe</Link>
          </div>
        </nav>
      </header>

      {/* ── LUXURY CAMPAIGN HERO (Gucci Style) ── */}
      <section className="relative h-[85vh] bg-[#eae4da] overflow-hidden flex flex-col justify-end items-center pb-16 px-6 border-b border-border/40">
        {/* Background campaign video loop */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-70"
        >
          <source src="/Home_service_professionals_in_mo…_202607212149.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/25 z-0" />

        <div className="relative z-10 text-center flex flex-col items-center gap-4 max-w-xl text-white">
          <span className="text-[10px] font-extrabold tracking-[0.3em] uppercase">FIXIT CAMPAIGN 2026</span>
          <h1 className="font-luxury text-4xl md:text-6xl font-black tracking-[0.2em] uppercase text-white leading-tight">
            THE ART OF CARE
          </h1>
          <p className="text-xs md:text-sm font-semibold opacity-90 max-w-sm tracking-wider">
            Discover a curated standard of plumbing, electrical, and heating restoration suites.
          </p>
          <Link 
            to="/booking" 
            className="border-2 border-white hover:bg-white hover:text-black transition text-white font-bold text-[10px] tracking-[0.2em] uppercase py-3.5 px-8 mt-2 rounded-none"
          >
            DISCOVER THE SERVICES
          </Link>
        </div>
      </section>

      {/* ── CURATED SERVICE COLLECTIONS (Gucci Editorial) ── */}
      <section className="py-24 px-6 max-w-5xl mx-auto flex flex-col gap-12">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-3">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Curated Collections</span>
          <h2 className="font-luxury text-3xl font-black text-black">THE INDIVIDUAL SUITES</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Collection 1: Plumbing */}
          <div className="flex flex-col gap-4">
            <Link to="/booking?category=plumbing" className="overflow-hidden aspect-[4/5] bg-muted border border-border/40 relative group">
              <img 
                src="/Indian_plumber_repairing_toilet_…_202607212249.jpeg" 
                alt="The Plumbing Suite" 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700" 
              />
            </Link>
            <div className="flex flex-col items-center text-center gap-1.5 mt-2">
              <h4 className="font-luxury text-sm font-black tracking-[0.2em] text-black">THE PLUMBING SUITE</h4>
              <p className="text-[10px] text-muted-foreground font-semibold">Faucet, pipe and drainage solutions.</p>
              <Link to="/booking?category=plumbing" className="text-primary text-[10px] font-bold tracking-widest uppercase border-b border-primary pb-0.5 mt-1 hover:opacity-85">
                EXPLORE SUITE
              </Link>
            </div>
          </div>

          {/* Collection 2: Electrical */}
          <div className="flex flex-col gap-4">
            <Link to="/booking?category=electrical" className="overflow-hidden aspect-[4/5] bg-muted border border-border/40 relative group">
              <img 
                src="/Electrician_repairing_electrical…_2K_202607212254.jpeg" 
                alt="The Electrical Collection" 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700" 
              />
            </Link>
            <div className="flex flex-col items-center text-center gap-1.5 mt-2">
              <h4 className="font-luxury text-sm font-black tracking-[0.2em] text-black">THE ELECTRICAL COLLECTION</h4>
              <p className="text-[10px] text-muted-foreground font-semibold">Wiring and safety engineering solutions.</p>
              <Link to="/booking?category=electrical" className="text-primary text-[10px] font-bold tracking-widest uppercase border-b border-primary pb-0.5 mt-1 hover:opacity-85">
                EXPLORE COLLECTION
              </Link>
            </div>
          </div>

          {/* Collection 3: Climate */}
          <div className="flex flex-col gap-4">
            <Link to="/booking?category=hvac" className="overflow-hidden aspect-[4/5] bg-muted border border-border/40 relative group">
              <img 
                src="/Technician_repairing_wall-mounte…_2K_202607221418.jpg" 
                alt="Climate line" 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700" 
              />
            </Link>
            <div className="flex flex-col items-center text-center gap-1.5 mt-2">
              <h4 className="font-luxury text-sm font-black tracking-[0.2em] text-black">THE CLIMATE LINE</h4>
              <p className="text-[10px] text-muted-foreground font-semibold">AC restoration & airflow calibration.</p>
              <Link to="/booking?category=hvac" className="text-primary text-[10px] font-bold tracking-widest uppercase border-b border-primary pb-0.5 mt-1 hover:opacity-85">
                EXPLORE LINE
              </Link>
            </div>
          </div>

          {/* Collection 4: Carpentry */}
          <div className="flex flex-col gap-4">
            <Link to="/booking?category=handyman" className="overflow-hidden aspect-[4/5] bg-muted border border-border/40 relative group">
              <img 
                src="/Carpenter_crafting_wooden_cabinet_2K_202607212258.jpeg" 
                alt="The Carpentry Cabinet" 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700" 
              />
            </Link>
            <div className="flex flex-col items-center text-center gap-1.5 mt-2">
              <h4 className="font-luxury text-sm font-black tracking-[0.2em] text-black">THE CARPENTRY CABINET</h4>
              <p className="text-[10px] text-muted-foreground font-semibold">Bespoke wood assemblies & mounting.</p>
              <Link to="/booking?category=handyman" className="text-primary text-[10px] font-bold tracking-widest uppercase border-b border-primary pb-0.5 mt-1 hover:opacity-85">
                EXPLORE CABINET
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── RUNWAY ARCHIVE: 3D REPAIR CAROUSEL ── */}
      <section className="py-24 px-6 max-w-5xl mx-auto flex flex-col gap-10 border-t border-border/40 overflow-hidden">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Runway Highlights</span>
          <h3 className="font-luxury text-2xl font-black text-black">THE REPAIR ARCHIVE</h3>
          <p className="text-[10px] text-muted-foreground font-semibold">
            Slide the 3D carousel to inspect completed projects in detail.
          </p>
        </div>
        <ThreeDPhotoCarousel />
      </section>

      {/* ── FIXIT CONCIERGE CLUB (Gucci Membership Style) ── */}
      <section className="py-24 px-6 bg-[#111111] text-white">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-8">
          <div className="flex flex-col items-center gap-2">
            <span className="border border-white/20 text-white font-extrabold text-[9px] tracking-[0.3em] uppercase px-4 py-1">
              FIXIT CONCIERGE
            </span>
            <h3 className="font-luxury text-3xl md:text-5xl font-black tracking-[0.2em] text-white mt-4">
              THE CLUB MEMBERSHIP
            </h3>
          </div>

          <p className="text-xs text-gray-400 font-semibold max-w-xl leading-relaxed tracking-wider">
            Experience complete household care. Subscribe to our concierge program for ₹299/month and receive pre-locked labor rates, top 1% rated technician matches, and zero emergency response dispatch fees.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-[10px] uppercase font-bold tracking-[0.2em] text-gray-400 w-full mt-4 border-t border-white/10 pt-8">
            <div>✓ ₹150 Order Discounts</div>
            <div>✓ background check verified</div>
            <div>✓ zero labor dispatch fees</div>
          </div>

          <Link 
            to="/settings" 
            className="bg-white hover:bg-transparent hover:text-white border-2 border-white text-black font-bold text-[10px] tracking-[0.25em] uppercase py-4 px-10 transition rounded-none mt-4 shadow-xl shadow-black/40"
          >
            JOIN CONCIERGE CLUB
          </Link>
        </div>
      </section>

      {/* ── FOOTNOTE CITIES ── */}
      <section className="bg-[#FAF9F6] border-t border-border/40 py-16 px-6 text-center">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <h4 className="text-[9px] uppercase font-bold tracking-[0.25em] text-black">Active Metropolitan Sectors</h4>
          <p className="text-[10px] font-semibold text-muted-foreground leading-relaxed max-w-xl mx-auto tracking-wide">
            Bangalore (Indiranagar, Koramangala, Whitefield) · Mumbai (Bandra, Andheri) · Delhi NCR · Hyderabad · Chennai · Pune
          </p>
        </div>
      </section>

      <Footer />
    </div>
  )
}
