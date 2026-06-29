import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, CheckCircle2, ChevronRight, BrainCircuit, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function RecruiterDashboard() {
  const [candidates, setCandidates] = useState<any[]>([])
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await axios.get('/api/candidates')
        setCandidates(res.data)
      } catch (err) {
        // Fallback mock data if API fails
        setCandidates([
          { id: '1', name: 'Alice Smith', role: 'Frontend Developer', match: 92, status: 'pending', explanation: { strengths: ['React', 'Framer Motion'], risks: ['Limited backend exp'], recommendation: 'Strong Hire' } },
          { id: '2', name: 'Bob Jones', role: 'Security Engineer', match: 88, status: 'pending', explanation: { strengths: ['Cybersecurity', 'AWS'], risks: ['High salary expectation'], recommendation: 'Hire' } }
        ])
      }
    }
    fetchCandidates()
  }, [])

  const handleApprove = async (id: string) => {
    try {
      await axios.post(`/api/candidates/${id}/approve`)
      navigate('/console')
    } catch (err) {
      console.error(err)
      // fallback
      navigate('/console')
    }
  }

  return (
    <div className="h-full flex flex-col relative space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-4xl font-extrabold tracking-tight">Recruiter Dashboard</h2>
      </div>

      <div className="flex gap-6 h-full overflow-hidden">
        {/* Candidate List */}
        <div className="w-1/2 overflow-y-auto pr-2 space-y-4 pb-10">
          {candidates.map((c, i) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              key={c.id}
              onClick={() => setSelectedCandidate(c)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${selectedCandidate?.id === c.id ? 'border-accent bg-accent/10 shadow-[0_0_20px_rgba(79,70,229,0.2)]' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">{c.name}</h3>
                  <p className="text-gray-400">{c.role}</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-lg font-bold ${c.match > 80 ? 'text-accent-emerald' : 'text-accent-amber'}`}>{c.match}% Match</span>
                  <span className="text-xs uppercase tracking-wider text-gray-500 bg-black/30 px-2 py-1 rounded mt-1">{c.status}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Explain AI Decision Panel */}
        <AnimatePresence>
          {selectedCandidate ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="w-1/2 bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col backdrop-blur-md overflow-y-auto relative"
            >
              <button onClick={() => setSelectedCandidate(null)} className="absolute top-6 right-6 text-gray-400 hover:text-white"><X size={20}/></button>
              
              <div className="flex items-center space-x-3 mb-6">
                <BrainCircuit className="w-8 h-8 text-accent-cyan" />
                <h3 className="text-2xl font-bold">Explain AI Decision</h3>
              </div>
              
              <div className="space-y-6 flex-1">
                <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                  <h4 className="text-sm text-gray-400 uppercase tracking-wider mb-2">Overall Recommendation</h4>
                  <p className="text-2xl font-bold text-white">{selectedCandidate.explanation?.recommendation || 'Pending Review'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-accent-emerald/5 border border-accent-emerald/20">
                    <h4 className="flex items-center text-sm font-bold text-accent-emerald mb-3"><CheckCircle2 className="w-4 h-4 mr-2" /> Strengths</h4>
                    <ul className="space-y-2">
                      {selectedCandidate.explanation?.strengths?.map((s: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start"><span className="mr-2 text-accent-emerald">•</span>{s}</li>
                      )) || <li className="text-sm text-gray-500">N/A</li>}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-accent-amber/5 border border-accent-amber/20">
                    <h4 className="flex items-center text-sm font-bold text-accent-amber mb-3"><AlertTriangle className="w-4 h-4 mr-2" /> Risks</h4>
                    <ul className="space-y-2">
                      {selectedCandidate.explanation?.risks?.map((r: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start"><span className="mr-2 text-accent-amber">•</span>{r}</li>
                      )) || <li className="text-sm text-gray-500">N/A</li>}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 mt-6">
                <button
                  onClick={() => handleApprove(selectedCandidate.id)}
                  className="w-full glow-btn shadow-[0_0_20px_rgba(79,70,229,0.4)] py-4 rounded-xl font-bold text-lg flex items-center justify-center"
                >
                  Approve Candidate <ChevronRight className="ml-2 w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="w-1/2 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
              <p className="text-gray-500">Select a candidate to view AI reasoning</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
