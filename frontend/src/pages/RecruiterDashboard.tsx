import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, CheckCircle2, ChevronRight, BrainCircuit, X, Mail, Target, AlertCircle, Sparkles, Upload, Loader2, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useRef } from 'react'
import axios from 'axios'

export default function RecruiterDashboard() {
  const [candidates, setCandidates] = useState<any[]>([])
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await axios.get('/api/candidates')
        setCandidates(res.data)
      } catch (err) {
        console.error('Failed to fetch candidates:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCandidates()
    const interval = setInterval(fetchCandidates, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleApprove = async (id: string) => {
    try {
      await axios.post(`/api/candidates/${id}/approve`)
      navigate('/console')
    } catch (err) {
      console.error('Approve failed:', err)
    }
  }

  const handleReject = async (id: string) => {
    try {
      await axios.post(`/api/candidates/${id}/reject`)
      const res = await axios.get('/api/candidates')
      setCandidates(res.data)
      setSelectedCandidate(null)
    } catch (err) {
      console.error('Reject failed:', err)
    }
  }

  const handleClear = async () => {
    if (!confirm('Are you sure you want to clear all candidates?')) return
    try {
      await axios.delete('/api/candidates/clear')
      setCandidates([])
      setSelectedCandidate(null)
    } catch (err) {
      console.error('Clear failed:', err)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      await axios.post('/api/candidates/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      // Refresh candidates list
      const res = await axios.get('/api/candidates')
      setCandidates(res.data)
    } catch (err) {
      console.error('Upload failed:', err)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="h-full flex flex-col relative space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">Recruiter Dashboard</h2>
          <p className="text-gray-400 mt-1">Review AI-analyzed candidates and approve for onboarding</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleClear}
            className="flex items-center space-x-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg transition-colors font-medium"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Candidates</span>
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center space-x-2 px-5 py-2.5 bg-accent/20 hover:bg-accent/30 text-accent-light border border-accent/30 rounded-lg transition-colors font-medium"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            <span>{uploading ? 'Uploading...' : 'Upload Resume'}</span>
          </button>
        </div>
        <input type="file" ref={fileInputRef} onChange={handleUpload} accept=".pdf,.txt" className="hidden" />
      </div>

      <div className="flex gap-6 flex-1 overflow-hidden">
        {/* Candidate List */}
        <div className="w-1/2 overflow-y-auto pr-2 space-y-4 pb-10">
          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-500">Loading candidates...</div>
          ) : candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-500 border border-dashed border-white/10 rounded-2xl">
              <p className="text-lg font-medium">No candidates yet</p>
              <p className="text-sm mt-2">Upload resumes from the Careers portal</p>
            </div>
          ) : (
            candidates.map((c, i) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                key={c.id}
                onClick={() => setSelectedCandidate(c)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  selectedCandidate?.id === c.id 
                    ? 'border-accent bg-accent/10 shadow-[0_0_20px_rgba(79,70,229,0.2)]' 
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold">{c.name}</h3>
                    <p className="text-gray-400">{c.role}</p>
                    {c.email && <p className="text-xs text-accent-cyan mt-1 flex items-center"><Mail className="w-3 h-3 mr-1" />{c.email}</p>}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-lg font-bold ${(c.skill_match_percent || 0) > 80 ? 'text-accent-emerald' : 'text-accent-amber'}`}>
                      {c.skill_match_percent || 0}% Match
                    </span>
                    <span className={`text-xs uppercase tracking-wider px-2 py-1 rounded mt-1 ${
                      c.status === 'approved' ? 'bg-accent-emerald/20 text-accent-emerald' : 'bg-accent-amber/20 text-accent-amber'
                    }`}>{c.status}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Explain AI Decision Panel */}
        <AnimatePresence mode="wait">
          {selectedCandidate ? (
            <motion.div
              key={selectedCandidate.id}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="w-1/2 bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col backdrop-blur-md overflow-y-auto relative"
            >
              <button onClick={() => setSelectedCandidate(null)} className="absolute top-6 right-6 text-gray-400 hover:text-white"><X size={20}/></button>
              
              <div className="flex items-center space-x-3 mb-6">
                <BrainCircuit className="w-8 h-8 text-accent-cyan" />
                <div>
                  <h3 className="text-2xl font-bold">Explain AI Decision</h3>
                  <p className="text-xs text-gray-400">{selectedCandidate.name} — {selectedCandidate.role}</p>
                </div>
              </div>
              
              <div className="space-y-5 flex-1">
                {/* Overall Recommendation */}
                <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                  <h4 className="text-sm text-gray-400 uppercase tracking-wider mb-2">Overall Recommendation</h4>
                  <p className="text-2xl font-bold text-white">{selectedCandidate.overall_recommendation || 'Pending Review'}</p>
                </div>

                {/* Skill Match Progress */}
                <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm text-gray-400 uppercase tracking-wider flex items-center"><Target className="w-4 h-4 mr-2" />Skill Match</h4>
                    <span className="text-lg font-bold text-accent-cyan">{selectedCandidate.skill_match_percent || 0}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3">
                    <div className="bg-gradient-to-r from-accent to-accent-cyan h-3 rounded-full transition-all duration-500" style={{width: `${selectedCandidate.skill_match_percent || 0}%`}} />
                  </div>
                </div>

                {/* Experience Summary */}
                {selectedCandidate.experience_summary && (
                  <div className="p-4 rounded-xl bg-black/30 border border-white/5">
                    <h4 className="text-sm text-gray-400 uppercase tracking-wider mb-2">Experience Summary</h4>
                    <p className="text-sm text-gray-300 leading-relaxed">{selectedCandidate.experience_summary}</p>
                  </div>
                )}

                {/* Why Shortlisted */}
                {selectedCandidate.why_shortlisted && (
                  <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
                    <h4 className="text-sm text-accent uppercase tracking-wider mb-2 flex items-center"><Sparkles className="w-4 h-4 mr-2" />Why Shortlisted</h4>
                    <p className="text-sm text-gray-300">{selectedCandidate.why_shortlisted}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Strengths */}
                  <div className="p-4 rounded-xl bg-accent-emerald/5 border border-accent-emerald/20">
                    <h4 className="flex items-center text-sm font-bold text-accent-emerald mb-3"><CheckCircle2 className="w-4 h-4 mr-2" />Strengths</h4>
                    <ul className="space-y-2">
                      {(selectedCandidate.key_strengths || []).map((s: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start"><span className="mr-2 text-accent-emerald">•</span>{s}</li>
                      ))}
                      {(!selectedCandidate.key_strengths || selectedCandidate.key_strengths.length === 0) && <li className="text-sm text-gray-500">N/A</li>}
                    </ul>
                  </div>
                  {/* Risks */}
                  <div className="p-4 rounded-xl bg-accent-amber/5 border border-accent-amber/20">
                    <h4 className="flex items-center text-sm font-bold text-accent-amber mb-3"><AlertTriangle className="w-4 h-4 mr-2" />Risks</h4>
                    <ul className="space-y-2">
                      {(selectedCandidate.risks || []).map((r: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start"><span className="mr-2 text-accent-amber">•</span>{r}</li>
                      ))}
                      {(!selectedCandidate.risks || selectedCandidate.risks.length === 0) && <li className="text-sm text-gray-500">None identified</li>}
                    </ul>
                  </div>
                </div>

                {/* Missing Skills */}
                {selectedCandidate.missing_skills && selectedCandidate.missing_skills.length > 0 && (
                  <div className="p-4 rounded-xl bg-accent-rose/5 border border-accent-rose/20">
                    <h4 className="flex items-center text-sm font-bold text-accent-rose mb-3"><AlertCircle className="w-4 h-4 mr-2" />Missing Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.missing_skills.map((s: string, idx: number) => (
                        <span key={idx} className="px-3 py-1 bg-accent-rose/10 border border-accent-rose/30 rounded-full text-xs text-accent-rose">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {selectedCandidate.status === 'pending' && (
                <div className="pt-6 border-t border-white/10 mt-6 flex space-x-4">
                  <button
                    onClick={() => handleReject(selectedCandidate.id)}
                    className="w-1/3 bg-white/5 hover:bg-accent-rose/10 text-gray-300 hover:text-accent-rose border border-white/10 hover:border-accent-rose/30 py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(selectedCandidate.id)}
                    className="w-2/3 glow-btn shadow-[0_0_20px_rgba(79,70,229,0.4)] py-4 rounded-xl font-bold text-lg flex items-center justify-center"
                  >
                    Approve Candidate <ChevronRight className="ml-2 w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="w-1/2 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
              <div className="text-center">
                <BrainCircuit className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Select a candidate to view AI reasoning</p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
