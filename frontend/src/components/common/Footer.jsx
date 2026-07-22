import { motion } from 'motion/react'

function Footer() {
  const links = [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Contact', href: '#' }
  ]

  return (
    <footer className="bg-card border-t border-border py-12 md:py-16 mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand column */}
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-black text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text">
              FIXIT
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              India's first Agentic AI platform for home repair.
            </p>
          </div>

          {/* Product links */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-foreground text-sm">Product</h3>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">Features</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">Pricing</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">Security</a>
          </div>

          {/* Company links */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-foreground text-sm">Company</h3>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">About</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">Blog</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition text-sm">Careers</a>
          </div>

          {/* Legal */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-foreground text-sm">Legal</h3>
            {links.map((link, idx) => (
              <motion.a
                key={link.label}
                href={link.href}
                className="text-muted-foreground hover:text-primary transition text-sm"
                whileHover={{ x: 4 }}
              >
                {link.label}
              </motion.a>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border my-8" />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} FIXIT. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition">Twitter</a>
            <a href="#" className="hover:text-foreground transition">LinkedIn</a>
            <a href="#" className="hover:text-foreground transition">Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer