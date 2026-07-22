import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4 md:px-8 md:py-6">
        <Link to="/" className="text-2xl md:text-3xl font-black text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text tracking-tight">
          FIXIT
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex gap-8 text-muted-foreground font-medium">
          <a href="#problem" className="hover:text-primary transition duration-300">Problem</a>
          <Link to="/solutions" className="hover:text-primary transition duration-300">Solutions</Link>
          <a href="#how" className="hover:text-primary transition duration-300">How It Works</a>
        </div>

        {/* Desktop CTA buttons */}
        <div className="hidden md:flex gap-3">
          <button className="border border-border bg-card text-foreground font-semibold px-6 py-2.5 rounded-full hover:bg-muted hover:border-primary transition duration-300 shadow-sm">
            Become a Pro
          </button>
          <button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold px-6 py-2.5 rounded-full hover:opacity-90 transition duration-300 shadow-lg shadow-primary/20">
            Book a Pro
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-foreground hover:bg-muted rounded-lg transition"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-card border-t border-border"
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              <a href="#problem" className="text-foreground hover:text-primary transition py-2 font-medium">Problem</a>
              <Link to="/solutions" className="text-foreground hover:text-primary transition py-2 font-medium">Solutions</Link>
              <a href="#how" className="text-foreground hover:text-primary transition py-2 font-medium">How It Works</a>
              <div className="flex gap-3 mt-2 flex-col">
                <button className="border border-border bg-card text-foreground font-semibold px-6 py-2.5 rounded-full hover:bg-muted hover:border-primary transition w-full">
                  Become a Pro
                </button>
                <button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold px-6 py-2.5 rounded-full hover:opacity-90 transition w-full">
                  Book a Pro
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default Navbar