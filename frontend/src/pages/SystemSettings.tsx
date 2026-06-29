import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Settings, Shield, Cpu, RefreshCw, Save, Check } from 'lucide-react'
import { motion } from 'framer-motion'

export default function SystemSettings() {
  const [settings, setSettings] = useState({
    risk_threshold: 50,
    auto_approve: false,
    demo_mode: true
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    axios.get('/api/settings').then(r => setSettings({
      risk_threshold: r.data.risk_threshold,
      auto_approve: r.data.auto_approve,
      demo_mode: r.data.demo_mode
    }))
  }, [])

  const handleSave = async () => {
    await axios.put('/api/settings', settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = async () => {
    await axios.post('/api/settings/reset')
    alert("Demo reset successfully!")
  }

  return (
    <div className="space-y-8 relative z-10">
      <div>
        <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
          System Settings
        </h2>
        <p className="text-gray-400 mt-2">Configure ArmorIQ guardrails and platform behavior.</p>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl hover:bg-white/10 transition-colors">
          <div className="flex items-center mb-6">
            <Shield className="text-accent-amber w-6 h-6 mr-3" />
            <h3 className="text-xl font-bold">ArmorIQ Risk Engine</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <label className="font-medium text-gray-300">Risk Threshold</label>
                <span className="text-accent-amber font-mono">{settings.risk_threshold}/100</span>
              </div>
              <input 
                type="range" min="10" max="90" step="5"
                value={settings.risk_threshold}
                onChange={e => setSettings({...settings, risk_threshold: parseInt(e.target.value)})}
                className="w-full accent-accent-amber bg-white/10 rounded-lg appearance-none h-2"
              />
              <p className="text-xs text-gray-500 mt-2">Any action scoring above this threshold will be held for cryptographic approval.</p>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div>
                <label className="font-medium text-gray-300">Auto-Approve Low Risk</label>
                <p className="text-xs text-gray-500">Automatically sign actions below 20</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.auto_approve} onChange={e => setSettings({...settings, auto_approve: e.target.checked})} />
                <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-emerald"></div>
              </label>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.1}} className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl hover:bg-white/10 transition-colors">
          <div className="flex items-center mb-6">
            <Cpu className="text-accent-cyan w-6 h-6 mr-3" />
            <h3 className="text-xl font-bold">LLM Orchestration</h3>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium text-gray-300">Demo Mode</label>
                <p className="text-xs text-gray-500">Use native intelligent mock responses</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.demo_mode} onChange={e => setSettings({...settings, demo_mode: e.target.checked})} />
                <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-cyan"></div>
              </label>
            </div>
            
            <div className="pt-4 border-t border-white/10">
              <button onClick={handleReset} className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg flex items-center justify-center transition-colors font-semibold">
                <RefreshCw className="w-4 h-4 mr-2" /> Reset Database
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      
      <div className="flex justify-end pt-4">
        <button onClick={handleSave} className="glow-btn flex items-center bg-white text-black hover:bg-gray-200">
          {saved ? <Check className="w-5 h-5 mr-2 text-green-500" /> : <Save className="w-5 h-5 mr-2" />}
          {saved ? 'Saved!' : 'Save Configurations'}
        </button>
      </div>
    </div>
  )
}
