import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (username === 'admin' && password === 'admin123') {
      onLogin()
      navigate('/recruiter')
    } else {
      setError('Invalid username or password. Default is admin / admin123')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ backgroundImage: "url('/bg-hero.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-govguard-bg/85 backdrop-blur-[2px]"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-accent-dark/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-govguard-cyan/10 blur-[100px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-10 rounded-2xl w-full max-w-md relative z-10 border border-white/10 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-accent/10 rounded-full mb-4">
            <Shield className="w-10 h-10 text-accent" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">GovGuard Auth</h2>
          <p className="text-gray-400 mt-2">Enterprise AI Governance</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-accent text-white"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-accent text-white"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center font-medium">{error}</p>}

          <button type="submit" className="w-full glow-btn bg-white text-black hover:bg-gray-200 py-3 rounded-lg font-bold">
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  )
}
