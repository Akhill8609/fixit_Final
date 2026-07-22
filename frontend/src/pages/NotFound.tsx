import React from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 text-center">
      <div className="max-w-md flex flex-col items-center gap-4">
        <AlertCircle className="w-16 h-16 text-primary" />
        <h1 className="text-3xl font-black tracking-tight">404 - Page Not Found</h1>
        <p className="text-muted-foreground font-medium">
          The page you are looking for does not exist or has been relocated.
        </p>
        <Link 
          to="/" 
          className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-full hover:opacity-90 transition shadow-lg shadow-primary/10 mt-2"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
