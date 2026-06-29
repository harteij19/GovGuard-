import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { ShieldAlert, Check, X } from 'lucide-react'

export default function Approvals() {
  const [approvals, setApprovals] = useState<any[]>([])

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('/api/approvals/?status=pending')
        setApprovals(res.data)
      } catch(e) {}
    }
    fetch()
    const int = setInterval(fetch, 2000)
    return () => clearInterval(int)
  }, [])

  const handleAction = async (id: string, action: 'approve'|'reject') => {
    try {
      if(action === 'approve') {
        await axios.post(`/api/approvals/${id}/approve`, { approver: 'Security Admin' })
      } else {
        await axios.post(`/api/approvals/${id}/reject`, { reason: 'Denied by admin' })
      }
      
      const appRes = await axios.get(`/api/approvals/?status=pending`)
      setApprovals(appRes.data)
      
      const sessId = approvals.find(a => a.id === id)?.session_id
      if(sessId) await axios.post(`/api/agents/sessions/${sessId}/resume`)
    } catch(e) { console.error(e) }
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center">
          <ShieldAlert className="text-accent-amber mr-3" size={32} />
          ArmorIQ Guardrails
        </h2>
        <p className="text-govguard-text-secondary mt-1">Cryptographic intervention required for high-risk autonomous actions.</p>
      </div>
      
      <div className="flex-1 bg-govguard-bg rounded-lg border border-govguard-border p-4 overflow-auto">
        <div className="space-y-4">
          {approvals.map(a => (
            <div key={a.id} className="p-5 rounded-xl border border-accent-amber/30 bg-govguard-card flex flex-col space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-lg text-accent-rose">High Risk Action Blocked: {a.action.tool_name}</h4>
                  <p className="text-govguard-text-secondary">Agent attempting to <span className="text-white font-medium">{a.action.description}</span> for {a.employee_name}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-accent-rose">{a.risk_score}/100</div>
                  <div className="text-xs text-govguard-text-secondary uppercase">Risk Score</div>
                </div>
              </div>
              <div className="bg-govguard-bg p-3 rounded border border-govguard-border text-sm font-mono text-accent-amber">
                Reason: {a.reason}
              </div>
              <div className="flex space-x-3">
                <button onClick={() => handleAction(a.id, 'approve')} className="flex-1 py-2 bg-accent-emerald/10 hover:bg-accent-emerald/20 border border-accent-emerald/50 text-accent-emerald rounded font-medium flex items-center justify-center transition-colors">
                  <Check size={18} className="mr-2" /> Cryptographically Sign & Approve
                </button>
                <button onClick={() => handleAction(a.id, 'reject')} className="flex-1 py-2 bg-accent-rose/10 hover:bg-accent-rose/20 border border-accent-rose/50 text-accent-rose rounded font-medium flex items-center justify-center transition-colors">
                  <X size={18} className="mr-2" /> Reject Action
                </button>
              </div>
            </div>
          ))}
          {approvals.length === 0 && <div className="text-center text-govguard-text-secondary py-10">No pending guardrail interventions.</div>}
        </div>
      </div>
    </div>
  )
}
