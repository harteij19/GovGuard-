import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Shield, ChevronRight } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen text-govguard-text overflow-hidden relative" style={{ backgroundImage: "url('/bg-hero.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-govguard-bg/85 backdrop-blur-[2px]"></div>
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full bg-accent-dark/20 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-govguard-cyan/10 blur-[120px] pointer-events-none" />
      
      <nav className="relative z-10 p-6 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center space-x-3">
          <Shield className="w-8 h-8 text-accent" />
          <span className="font-bold text-2xl tracking-tight">GovGuard</span>
        </div>
        <div className="flex items-center space-x-6">
          <Link to="/careers" className="text-govguard-text hover:text-white transition-colors">Careers</Link>
          <Link to="/login" className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all backdrop-blur-md font-medium text-white">Login</Link>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center justify-center text-center px-4 pt-32 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-accent-cyan"></span>
            <span className="text-sm font-medium text-gray-300">Introducing ArmorIQ System</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8 leading-tight">
            The Autonomous <br/>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent to-accent-cyan">Workforce</span> Platform
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
            GovGuard orchestrates AI agents to handle background checks, compliance, and recruitment with human-in-the-loop guardrails.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link to="/login" className="glow-btn px-8 py-4 rounded-full font-bold text-lg flex items-center w-full sm:w-auto justify-center shadow-[0_0_30px_rgba(79,70,229,0.5)]">
              Enter Console <ChevronRight className="ml-2 w-5 h-5" />
            </Link>
            <Link to="/careers" className="px-8 py-4 rounded-full font-bold text-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all w-full sm:w-auto justify-center flex items-center">
              View Open Roles
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
