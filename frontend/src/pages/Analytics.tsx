import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import { TrendingUp, ShieldAlert, Users } from 'lucide-react'

const hireData = [
  { name: 'Jan', hires: 40, candidates: 120 },
  { name: 'Feb', hires: 55, candidates: 150 },
  { name: 'Mar', hires: 45, candidates: 180 },
  { name: 'Apr', hires: 80, candidates: 250 },
  { name: 'May', hires: 120, candidates: 350 },
  { name: 'Jun', hires: 160, candidates: 420 },
]

const riskData = [
  { name: 'Week 1', blocks: 12, warnings: 25 },
  { name: 'Week 2', blocks: 15, warnings: 30 },
  { name: 'Week 3', blocks: 8, warnings: 18 },
  { name: 'Week 4', blocks: 20, warnings: 45 },
]

export default function Analytics() {
  return (
    <div className="h-full flex flex-col space-y-6 overflow-y-auto pr-2 pb-10">
      <h2 className="text-4xl font-extrabold tracking-tight">Analytics Overview</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 col-span-1 lg:col-span-2">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="text-accent" />
            <h3 className="text-xl font-bold">Hires vs Candidates (YTD)</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hireData}>
                <defs>
                  <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="candidates" stroke="#06b6d4" fillOpacity={1} fill="url(#colorCand)" />
                <Area type="monotone" dataKey="hires" stroke="#4f46e5" fillOpacity={1} fill="url(#colorHires)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="flex items-center space-x-2 mb-6">
            <ShieldAlert className="text-accent-amber" />
            <h3 className="text-xl font-bold">Risk Interventions</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Legend />
                <Bar dataKey="warnings" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="blocks" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6">
          <Users className="w-8 h-8 text-accent-cyan mb-4" />
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-1">Time to Hire</p>
          <p className="text-4xl font-bold">4.2 <span className="text-lg text-gray-500 font-normal">days</span></p>
          <p className="text-accent-emerald text-sm mt-2">↓ 68% vs traditional</p>
        </motion.div>
        
        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6">
          <ShieldAlert className="w-8 h-8 text-accent-amber mb-4" />
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-1">Auto-rejected Fraud</p>
          <p className="text-4xl font-bold">127 <span className="text-lg text-gray-500 font-normal">cases</span></p>
          <p className="text-accent-emerald text-sm mt-2">100% precision rate</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass-panel p-6">
          <TrendingUp className="w-8 h-8 text-accent mb-4" />
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-1">Offer Acceptance</p>
          <p className="text-4xl font-bold">94%</p>
          <p className="text-accent-emerald text-sm mt-2">↑ 12% MoM</p>
        </motion.div>
      </div>
    </div>
  )
}
