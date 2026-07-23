import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Heart, 
  Plus, 
  Trash2, 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  Gauge, 
  Clock, 
  Zap, 
  Droplet,
  Smartphone,
  CheckCircle,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react'
import SidebarLayout from '@/components/common/SidebarLayout'
import { useAuthStore } from '@/store/authStore'
import { useTranslation } from 'react-i18next'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

interface Appliance {
  id: number
  name: string
  category: string
  purchase_date: string
  warranty_expiry: string
  health_score: number
  telemetry_status: string
}

interface IotSensor {
  id: number
  device_type: string
  current_value: number
  status: string
}

export default function HomeHealth() {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  
  // Appliance Inventory
  const [appliances, setAppliances] = useState<Appliance[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Kitchen')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [warrantyExpiry, setWarrantyExpiry] = useState('')

  // IoT Sensor Telemetry
  const [sensors, setSensors] = useState<IotSensor[]>([])
  const [chartData, setChartData] = useState<{ time: string; power: number; water: number }[]>([])

  const fetchInventory = () => {
    axios.get(`${API_BASE}/api/appliances`)
      .then(res => setAppliances(res.data))
      .catch(err => console.error("Error loading appliances:", err))
  }

  const fetchTelemetry = () => {
    axios.get(`${API_BASE}/api/iot-telemetry`)
      .then(res => {
        setSensors(res.data)
        
        const powerSensor = res.data.find((s: any) => s.device_type === 'energy_monitor')
        const waterSensor = res.data.find((s: any) => s.device_type === 'water_flow')
        
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        
        setChartData(prev => {
          const updated = [...prev, {
            time: now,
            power: powerSensor ? powerSensor.current_value : 1.2,
            water: waterSensor ? waterSensor.current_value : 12.0
          }]
          if (updated.length > 8) updated.shift()
          return updated
        })
      })
      .catch(err => console.error("Error loading telemetry:", err))
  }

  // Initial load
  useEffect(() => {
    fetchInventory()
    fetchTelemetry()

    const interval = setInterval(fetchTelemetry, 4000)
    return () => clearInterval(interval)
  }, [])

  const handleAddAppliance = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return

    axios.post(`${API_BASE}/api/appliances`, {
      property_id: user?.properties[0]?.id || 1,
      name,
      category,
      purchase_date: purchaseDate,
      warranty_expiry: warrantyExpiry
    })
    .then(() => {
      fetchInventory()
      setName('')
      setPurchaseDate('')
      setWarrantyExpiry('')
      setShowAddForm(false)
    })
    .catch(err => console.error("Error adding appliance:", err))
  }

  const handleDeleteAppliance = (id: number) => {
    axios.delete(`${API_BASE}/api/appliances/${id}`)
      .then(() => fetchInventory())
      .catch(err => console.error(err))
  }

  const leakSensor = sensors.find(s => s.device_type === 'leak_detector')
  const hasLeak = leakSensor && leakSensor.status === 'leak_detected'

  const avgHealth = appliances.length > 0 
    ? Math.round(appliances.reduce((acc, a) => acc + a.health_score, 0) / appliances.length)
    : 95

  return (
    <SidebarLayout>
      <div className="flex flex-col gap-8 max-w-6xl">
        
        {/* Page Header */}
        <div className="text-center py-6 border-b border-border/40 max-w-xl mx-auto flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary">Smart Living</span>
          <h1 className="font-luxury text-3xl font-black text-foreground">{t('nav.home_health', 'HOME HEALTH & IOT')}</h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
            {t('home_health.subtitle')}
          </p>
        </div>

        {/* Water Leak Alarm banner */}
        {hasLeak && (
          <div className="bg-red-600 text-background p-6 flex items-start gap-4 border-2 border-red-300 animate-pulse">
            <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[11px] uppercase tracking-[0.2em]">Emergency: Water Leak Detected</h4>
              <p className="text-[10px] font-semibold mt-1 opacity-90 leading-relaxed">
                Smart valve sensor detected abnormal moisture near the washing machine outlet. 
                Please shut off the primary mains inlet immediately to minimize damage.
              </p>
              <a
                href="/client/booking"
                className="mt-3 inline-block bg-card text-red-600 font-bold text-[10px] uppercase tracking-wider py-2.5 px-6 hover:bg-muted transition"
              >
                Dispatch Emergency Plumber
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Health Gauge & Telemetry Values */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Health Score Card */}
            <div className="bg-card border border-border/60 p-6 flex flex-col items-center text-center gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest self-start border-b border-border/40 pb-3 w-full">{t('home_health.safety_score')}</h3>
              
              <div className="relative w-32 h-32 flex items-center justify-center mt-2">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-muted" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-foreground" strokeDasharray={`${avgHealth}, 100`} strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-serif font-black">{avgHealth}</span>
                  <span className="text-[8px] text-muted-foreground block font-bold uppercase tracking-wider mt-0.5">{t('home_health.safety_index')}</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground font-semibold leading-relaxed px-2">
                Averaged from {appliances.length} active household appliances and IoT valve diagnostics.
              </p>
            </div>

            {/* Smart Sensors Panel */}
            <div className="bg-card border border-border/60 p-6 flex flex-col gap-4">
              <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">{t('home_health.smart_iot')}</h3>
              
              <div className="flex flex-col gap-3">
                {sensors.map((s, idx) => (
                  <div key={idx} className="p-3 bg-muted border border-border/60 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {s.device_type === 'water_flow' && <Droplet className="w-4 h-4 text-foreground" />}
                      {s.device_type === 'energy_monitor' && <Zap className="w-4 h-4 text-foreground" />}
                      {s.device_type === 'leak_detector' && <Smartphone className="w-4 h-4 text-foreground" />}
                      <span className="text-xs font-bold capitalize">{s.device_type.replace('_', ' ')}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-black">
                        {s.device_type === 'water_flow' && `${s.current_value} L/min`}
                        {s.device_type === 'energy_monitor' && `${s.current_value} kW`}
                        {s.device_type === 'leak_detector' && (s.current_value === 0 ? 'Optimal' : 'Leak!')}
                      </p>
                      <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider mt-0.5">
                        {s.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Telemetry charts and Inventory list */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Live Chart Display */}
            {chartData.length > 0 && (
              <div className="bg-card border border-border/60 p-6 flex flex-col gap-4">
                <h3 className="font-luxury text-[11px] font-black tracking-widest border-b border-border/40 pb-3">{t('home_health.telemetry')}</h3>
                
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <XAxis dataKey="time" stroke="var(--color-muted-foreground)" fontSize={9} />
                      <YAxis stroke="var(--color-muted-foreground)" fontSize={9} />
                      <Tooltip />
                      <Line type="monotone" dataKey="power" name="Power (kW)" stroke="var(--color-primary)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="water" name="Water (L/min)" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Appliance inventory card */}
            <div className="bg-card border border-border/60 p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-border/40 pb-3">
                <h3 className="font-luxury text-[11px] font-black tracking-widest">{t('home_health.inventory')}</h3>
                <button
                  type="button"
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-foreground text-background font-bold px-5 py-2 rounded-none hover:bg-foreground/90 transition text-[10px] uppercase tracking-wider flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> {t('home_health.add')}
                </button>
              </div>

              {/* Add Appliance form */}
              {showAddForm && (
                <form onSubmit={handleAddAppliance} className="p-5 bg-muted border border-border/60 flex flex-col gap-4">
                  <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Register Appliance</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Appliance Model / Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Samsung Inverter Fridge" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)}
                        className="border border-border/60 bg-card p-2.5 focus:outline-none focus:border-foreground text-xs"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Category</label>
                      <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)}
                        className="border border-border/60 bg-card p-2.5 focus:outline-none focus:border-foreground font-bold text-xs"
                      >
                        <option value="Kitchen">Kitchen</option>
                        <option value="HVAC">AC / HVAC</option>
                        <option value="Laundry">Laundry</option>
                        <option value="Plumbing">Plumbing</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Purchase Date</label>
                      <input 
                        type="date" 
                        value={purchaseDate} 
                        onChange={(e) => setPurchaseDate(e.target.value)}
                        className="border border-border/60 bg-card p-2.5 focus:outline-none focus:border-foreground text-xs"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-muted-foreground uppercase tracking-wider font-bold">Warranty Expiry</label>
                      <input 
                        type="date" 
                        value={warrantyExpiry} 
                        onChange={(e) => setWarrantyExpiry(e.target.value)}
                        className="border border-border/60 bg-card p-2.5 focus:outline-none focus:border-foreground font-bold text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-foreground text-background font-bold py-3 px-6 hover:bg-foreground/90 transition text-[10px] uppercase tracking-[0.2em] self-end mt-2"
                  >
                    Confirm Registration
                  </button>
                </form>
              )}

              {/* Appliances list table */}
              {appliances.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {appliances.map((a) => (
                    <div key={a.id} className="p-4 bg-muted border border-border/60 flex justify-between items-center gap-4 hover:border-foreground/30 transition">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-xs uppercase tracking-wider">{a.name}</h4>
                          <span className="text-[8px] bg-muted px-2 py-0.5 font-bold uppercase text-muted-foreground border border-border/60 tracking-wider">
                            {a.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" /> Purchase: {a.purchase_date || 'N/A'} · Warranty: {a.warranty_expiry || 'N/A'}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-black">{a.health_score}%</span>
                          <span className="text-[8px] block text-muted-foreground font-bold uppercase tracking-wider">{a.telemetry_status}</span>
                        </div>
                        <button 
                          onClick={() => handleDeleteAppliance(a.id)}
                          className="text-muted-foreground hover:text-red-600 p-1.5 hover:bg-muted/80 transition"
                          title="Delete Appliance"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 text-muted-foreground border border-dashed border-border/60 flex flex-col items-center">
                  <FileSpreadsheet className="w-8 h-8 mb-2 opacity-30" />
                  <p className="font-bold text-xs uppercase tracking-wider">No registered appliances</p>
                  <p className="text-[10px] mt-0.5">Click Add to begin tracking appliance warranties and telemetry health.</p>
                </div>
              )}

            </div>

          </div>

        </div>

      </div>
    </SidebarLayout>
  )
}
