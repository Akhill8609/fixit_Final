import { create } from 'zustand'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

export interface UserProperty {
  id: string
  name: string
  address: string
  type: 'Apartment' | 'House' | 'Office'
}

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  role: 'user' | 'technician' | 'admin'
  phone?: string
  properties: UserProperty[]
}

interface AuthState {
  user: UserProfile | null
  loading: boolean
  error: string | null
  setUser: (user: UserProfile | null) => void
  loginMock: (role?: 'user' | 'technician' | 'admin') => Promise<void>
  logout: () => Promise<void>
  addProperty: (name: string, address: string, type: 'Apartment' | 'House' | 'Office') => Promise<void>
  deleteProperty: (propertyId: string) => Promise<void>
  syncProfile: () => Promise<void>
}

export const DEFAULT_USER: UserProfile = {
  uid: 'mock-user-default',
  email: 'tanmay@fixit.com',
  displayName: 'Tanmay Kumar',
  role: 'user',
  phone: '+91 98765 43210',
  properties: [
    { id: '1', name: 'Primary Residence', address: 'Indiranagar, Bangalore, KA', type: 'Apartment' }
  ]
}

// Retrieve cached session from localStorage if exists
const cachedUserStr = localStorage.getItem('fixit_user')
let initialUser: UserProfile = DEFAULT_USER
try {
  if (cachedUserStr) {
    initialUser = JSON.parse(cachedUserStr)
    // Force reset role to 'user' if they got stuck in technician mode accidentally
    initialUser.role = 'user'
    
    // Ensure properties are reset if they were wiped by the technician mode
    if (!initialUser.properties || initialUser.properties.length === 0) {
      initialUser.properties = DEFAULT_USER.properties
    }
  }
} catch (e) {
  console.error("Failed to parse cached user:", e)
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialUser,
  loading: false,
  error: null,
  setUser: (user) => {
    if (user) {
      localStorage.setItem('fixit_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('fixit_user')
    }
    set({ user })
  },
  
  loginMock: async (role = 'user') => {
    set({ loading: true, error: null })
    try {
      const mockDetails = {
        user: { email: 'tanmay@fixit.com', displayName: 'Tanmay Kumar', role: 'user' },
        technician: { email: 'technician@fixit.com', displayName: 'Ramesh Kumar', role: 'technician' },
        admin: { email: 'admin@fixit.com', displayName: 'FixIt Admin', role: 'admin' }
      }
      
      const { email, displayName } = mockDetails[role]
      
      // Register or Login on FastAPI backend
      const res = await axios.post(`${API_BASE}/api/auth/register-or-login`, {
        email,
        display_name: displayName,
        role: role
      })
      
      const dbUser = res.data
      
      const mappedUser: UserProfile = {
        uid: dbUser.uid || `mock-uid-${dbUser.id}`,
        email: dbUser.email,
        displayName: dbUser.display_name,
        photoURL: dbUser.photo_url,
        role: dbUser.role as 'user' | 'technician' | 'admin',
        phone: dbUser.phone || '',
        properties: (dbUser.properties || []).map((p: any) => ({
          id: String(p.id),
          name: p.name,
          address: p.address,
          type: p.property_type
        }))
      }
      
      localStorage.setItem('fixit_user', JSON.stringify(mappedUser))
      set({ user: mappedUser, loading: false })
    } catch (e: any) {
      set({ error: e.response?.data?.detail || e.message || 'Login failed', loading: false })
    }
  },
  
  logout: async () => {
    set({ loading: true })
    await new Promise((resolve) => setTimeout(resolve, 300))
    localStorage.removeItem('fixit_user')
    set({ user: DEFAULT_USER, loading: false })
  },

  addProperty: async (name, address, type) => {
    const { user } = get()
    if (!user) return
    set({ loading: true, error: null })
    try {
      const res = await axios.post(`${API_BASE}/api/auth/properties`, {
        name,
        address,
        property_type: type
      }, {
        params: { email: user.email }
      })
      
      const newProp = res.data
      const updatedProperties = [
        ...user.properties,
        {
          id: String(newProp.id),
          name: newProp.name,
          address: newProp.address,
          type: newProp.property_type as 'Apartment' | 'House' | 'Office'
        }
      ]
      
      const updatedUser = { ...user, properties: updatedProperties }
      localStorage.setItem('fixit_user', JSON.stringify(updatedUser))
      set({
        user: updatedUser,
        loading: false
      })
    } catch (e: any) {
      set({ error: e.response?.data?.detail || e.message || 'Failed to add property', loading: false })
    }
  },

  deleteProperty: async (propertyId) => {
    const { user } = get()
    if (!user) return
    set({ loading: true, error: null })
    try {
      await axios.delete(`${API_BASE}/api/auth/properties/${propertyId}`, {
        params: { email: user.email }
      })
      
      const updatedProperties = user.properties.filter(p => p.id !== propertyId)
      const updatedUser = { ...user, properties: updatedProperties }
      localStorage.setItem('fixit_user', JSON.stringify(updatedUser))
      
      set({
        user: updatedUser,
        loading: false
      })
    } catch (e: any) {
      set({ error: e.response?.data?.detail || e.message || 'Failed to delete property', loading: false })
    }
  },

  syncProfile: async () => {
    const { user } = get()
    if (!user) return
    try {
      const res = await axios.get(`${API_BASE}/api/auth/profile`, {
        params: { email: user.email }
      })
      const dbUser = res.data
      const mappedUser: UserProfile = {
        uid: dbUser.uid || `mock-uid-${dbUser.id}`,
        email: dbUser.email,
        displayName: dbUser.display_name,
        photoURL: dbUser.photo_url,
        role: dbUser.role as 'user' | 'technician' | 'admin',
        phone: dbUser.phone || '',
        properties: (dbUser.properties || []).map((p: any) => ({
          id: String(p.id),
          name: p.name,
          address: p.address,
          type: p.property_type
        }))
      }
      localStorage.setItem('fixit_user', JSON.stringify(mappedUser))
      set({ user: mappedUser })
    } catch (e) {
      console.error("Failed to sync profile:", e)
    }
  }
}))
