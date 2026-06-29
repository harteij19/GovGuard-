import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Activity, ShieldAlert, CheckCircle2, AlertTriangle, Plus, Play, Pause, ChevronDown, ChevronUp, Loader2, Clock, UploadCloud, X } from 'lucide-react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null)
  const [sessions, setSessions] = useState<any[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [activeSessionData, setActiveSessionData] = useState<any>(null)
  const [loadingNew, setLoadingNew] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const [mRes, sRes] = await Promise.all([
          axios.get('/api/dashboard/metrics'),
          axios.get('/api/agents/sessions')
        ])
        setMetrics(mRes.data)
        setSessions(sRes.data)
      } catch (e) {}
    }
    fetch()
    const int = setInterval(fetch, 2000)
    return () => clearInterval(int)
  }, [])

  useEffect(() => {
    let int: any;
    if (expandedId) {
      const fetchDetails = async () => {
        try {
          const res = await axios.get(`/api/agents/sessions/${expandedId}`)
          setActiveSessionData(res.data)
        } catch (e) {}
      }
      fetchDetails()
      int = setInterval(fetchDetails, 1000)
    } else {
      setActiveSessionData(null)
    }
    return () => { if (int) clearInterval(int) }
  }, [expandedId])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    const file = e.target.files[0]
    setUploading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const res = await axios.post('/api/candidates/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setShowUpload(false)
      window.location.href = '/recruiter'
    } catch (err) {
      console.error(err)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const getActionIcon = (status: string) => {
    switch(status) {
      case 'completed': return <CheckCircle2 className="text-accent-emerald w-5 h-5" />
      case 'executing': return <Loader2 className="text-accent-cyan w-5 h-5 animate-spin" />
      case 'held': return <ShieldAlert className="text-accent-amber w-5 h-5" />
      case 'rejected': return <AlertTriangle className="text-accent-rose w-5 h-5" />
      default: return <Clock className="text-govguard-text-secondary w-5 h-5" />
    }
  }

  return (
    <div className="space-y-6 h-full flex flex-col relative perspective-1000">
      <div className="flex justify-between items-center z-10">
        <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
          Agent Fleet
        </h2>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowUpload(true)} 
          className="glow-btn flex items-center shadow-[0_0_20px_rgba(79,70,229,0.4)]"
        >
          <UploadCloud className="w-5 h-5 mr-2"/> Onboard Candidate
        </motion.button>
      </div>
      
      {metrics && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-4 gap-4 z-10"
        >
          <TiltCard><MetricCard title="Active Agents" value={metrics.running_agents} icon={Activity} color="text-accent-emerald" /></TiltCard>
          <TiltCard><MetricCard title="Guardrails Triggered" value={metrics.held_actions} icon={ShieldAlert} color="text-accent-amber" /></TiltCard>
          <TiltCard><MetricCard title="Completed Tasks" value={metrics.completed_actions} icon={CheckCircle2} color="text-accent-cyan" /></TiltCard>
          <TiltCard><MetricCard title="Avg Risk Score" value={metrics.avg_risk_score.toFixed(1)} icon={AlertTriangle} color="text-accent-rose" /></TiltCard>
        </motion.div>
      )}
      
      <div className="flex-1 bg-govguard-card/30 backdrop-blur-xl rounded-2xl border border-white/10 p-4 overflow-auto z-10 shadow-2xl">
        <h3 className="text-xl font-semibold mb-4 text-white/80">Active Sessions</h3>
        <div className="space-y-3">
          {sessions.map((s, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={s.id} 
              className="rounded-xl border border-white/10 bg-white/5 overflow-hidden hover:bg-white/10 transition-all duration-300 backdrop-blur-md"
            >
              <div 
                className="p-5 flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-full ${s.status === 'held' ? 'bg-accent-amber/20 text-accent-amber shadow-[0_0_15px_rgba(245,158,11,0.3)]' : s.status === 'completed' ? 'bg-accent-emerald/20 text-accent-emerald shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-accent-cyan/20 text-accent-cyan shadow-[0_0_15px_rgba(6,182,212,0.3)]'}`}>
                    {s.status === 'held' ? <Pause size={20} /> : s.status === 'completed' ? <CheckCircle2 size={20} /> : <Play size={20} className={s.status === 'executing' ? "animate-pulse" : ""} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-white">{s.employee_name}</h4>
                    <p className="text-sm text-gray-400">{s.employee_role} | {s.action_count} actions</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${s.status === 'held' ? 'bg-accent-amber/10 text-accent-amber border border-accent-amber/30' : s.status === 'completed' ? 'bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/30' : 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30'}`}>
                    {s.status}
                  </span>
                  {expandedId === s.id ? <ChevronUp className="text-gray-400" /> : <ChevronDown className="text-gray-400" />}
                </div>
              </div>
              
              <AnimatePresence>
                {expandedId === s.id && activeSessionData && activeSessionData.id === s.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-white/10 bg-black/20 p-6"
                  >
                    <div className="space-y-4">
                      {activeSessionData.actions.map((action: any, index: number) => (
                        <div key={action.id} className="flex items-start">
                          <div className="flex flex-col items-center mr-4">
                            <div className={`rounded-full p-1.5 bg-gray-900 border border-white/20 z-10 ${action.status === 'executing' ? 'shadow-[0_0_15px_rgba(6,182,212,0.5)]' : ''}`}>
                               {getActionIcon(action.status)}
                            </div>
                            {index !== activeSessionData.actions.length - 1 && (
                              <div className={`w-0.5 h-12 mt-1 ${action.status === 'completed' ? 'bg-accent-emerald/50' : 'bg-white/10'}`} />
                            )}
                          </div>
                          <motion.div 
                            whileHover={{ scale: 1.02 }}
                            className={`flex-1 p-4 rounded-xl border ${action.status === 'executing' ? 'border-accent-cyan/50 bg-accent-cyan/10' : action.status === 'held' ? 'border-accent-amber/50 bg-accent-amber/10' : 'border-white/10 bg-white/5'}`}
                          >
                            <div className="flex justify-between">
                              <span className={`font-medium ${action.status === 'executing' ? 'text-accent-cyan' : action.status === 'held' ? 'text-accent-amber' : action.status === 'completed' ? 'text-accent-emerald' : 'text-gray-300'}`}>
                                {action.description}
                              </span>
                              <span className="text-xs font-mono text-gray-500 bg-black/40 px-2 py-1 rounded">Risk: {action.risk_score}</span>
                            </div>
                            {action.status === 'executing' && (
                              <div className="mt-2 text-xs text-accent-cyan animate-pulse font-medium">Processing autonomous action...</div>
                            )}
                            {action.status === 'held' && (
                              <div className="mt-2 text-xs text-accent-amber flex items-center font-bold">
                                <ShieldAlert size={14} className="mr-1" /> Blocked by ArmorIQ Guardrail - Pending Human Signature
                              </div>
                            )}
                          </motion.div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Resume Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowUpload(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-govguard-card border border-white/20 p-8 rounded-3xl shadow-2xl relative z-10 max-w-lg w-full"
            >
              <button onClick={() => setShowUpload(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
              <h2 className="text-2xl font-bold mb-2">Onboard Candidate</h2>
              <p className="text-gray-400 mb-6">Upload a resume (PDF/TXT). ArmorIQ will parse it and autonomously begin the onboarding process.</p>
              
              <div 
                className="border-2 border-dashed border-accent-cyan/50 rounded-2xl p-10 flex flex-col items-center justify-center bg-accent-cyan/5 hover:bg-accent-cyan/10 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-accent-cyan animate-spin mb-4" />
                    <p className="font-medium text-accent-cyan">Parsing Resume with ArmorIQ...</p>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-12 h-12 text-accent-cyan mb-4" />
                    <p className="font-medium">Click to select resume</p>
                    <p className="text-sm text-gray-500 mt-2">PDF or TXT files only</p>
                  </>
                )}
              </div>
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept=".txt,.pdf" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MetricCard({title, value, icon: Icon, color}: any) {
  return (
    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center space-x-4 h-full backdrop-blur-md">
      <div className={`p-4 rounded-xl bg-black/40 border border-white/5 shadow-inner ${color}`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-extrabold text-white">{value}</p>
      </div>
    </div>
  )
}

// 3D Tilt Wrapper
function TiltCard({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  const rotateX = useTransform(y, [-100, 100], [10, -10])
  const rotateY = useTransform(x, [-100, 100], [-10, 10])

  function handleMouse(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - rect.left - rect.width / 2)
    y.set(event.clientY - rect.top - rect.height / 2)
  }

  function handleMouseLeave() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      style={{ perspective: 1000 }}
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
      className="h-full"
    >
      <motion.div style={{ rotateX, rotateY }} className="h-full transition-shadow duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] rounded-2xl">
        {children}
      </motion.div>
    </motion.div>
  )
}
