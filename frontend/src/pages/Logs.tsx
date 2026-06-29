import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function Logs() {
  const [logs, setLogs] = useState<any[]>([])

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('/api/audit')
        setLogs(res.data)
      } catch(e) {}
    }
    fetch()
    const int = setInterval(fetch, 3000)
    return () => clearInterval(int)
  }, [])

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Cryptographic Audit Trail</h2>
        <p className="text-govguard-text-secondary mt-1">Immutable ledger of all agent actions and human approvals.</p>
      </div>
      
      <div className="flex-1 bg-govguard-bg rounded-lg border border-govguard-border overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-govguard-card text-govguard-text-secondary sticky top-0 border-b border-govguard-border">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Event</th>
                <th className="px-6 py-3">Actor</th>
                <th className="px-6 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b border-govguard-border hover:bg-govguard-card/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${log.event_type.includes('held') ? 'bg-accent-amber/20 text-accent-amber' : log.event_type.includes('approve') ? 'bg-accent-emerald/20 text-accent-emerald' : 'bg-govguard-border text-white'}`}>
                      {log.event_type}
                    </span>
                  </td>
                  <td className="px-6 py-4">{log.actor}</td>
                  <td className="px-6 py-4 font-mono text-xs text-govguard-text-secondary truncate max-w-xs">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
