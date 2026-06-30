import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Shield, Settings, Activity, Users, BarChart, LogOut } from 'lucide-react'
import Landing from './pages/Landing'
import Careers from './pages/Careers'
import RecruiterDashboard from './pages/RecruiterDashboard'
import AgentConsole from './pages/AgentConsole'
import Approvals from './pages/Approvals'
import Logs from './pages/Logs'
import Analytics from './pages/Analytics'
import SystemSettings from './pages/SystemSettings'
import Login from './pages/Login'
import { useState } from 'react'

function App() {
  const location = useLocation()
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('govguard_auth') === 'true')
  
  const handleLogin = () => {
    localStorage.setItem('govguard_auth', 'true')
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('govguard_auth')
    setIsAuthenticated(false)
  }
  
  const isPublicRoute = ['/', '/careers', '/login'].includes(location.pathname)

  const navItems = [
    { path: '/console', icon: LayoutDashboard, label: 'Agent Console' },
    { path: '/recruiter', icon: Users, label: 'Recruiter' },
    { path: '/approvals', icon: Shield, label: 'Guardrails' },
    { path: '/logs', icon: Activity, label: 'Audit Logs' },
    { path: '/analytics', icon: BarChart, label: 'Analytics' },
    { path: '/settings', icon: Settings, label: 'Settings' }
  ]

  if (isPublicRoute || !isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Login onLogin={handleLogin} />} />
      </Routes>
    )
  }

  return (
    <div className="flex h-screen bg-govguard-bg overflow-hidden text-govguard-text font-sans selection:bg-accent-dark selection:text-white">
      {/* Sidebar */}
      <aside className="w-64 glass-panel m-4 flex flex-col justify-between border-r-0 z-20 shrink-0">
        <div>
          <div className="p-6 flex items-center space-x-3 border-b border-govguard-border">
            <Shield className="w-8 h-8 text-accent" />
            <div>
              <h1 className="font-bold text-xl tracking-tight">GovGuard</h1>
              <p className="text-xs text-govguard-text-secondary uppercase tracking-wider font-semibold">ArmorIQ Enabled</p>
            </div>
          </div>
          <nav className="p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  location.pathname === item.path 
                  ? 'bg-accent/10 text-accent font-medium' 
                  : 'text-govguard-text-secondary hover:bg-govguard-border hover:text-govguard-text'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
        
        <div className="p-4 border-t border-govguard-border">
          <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg text-govguard-text-secondary hover:bg-govguard-border hover:text-white transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto p-4 pl-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-accent-dark/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-govguard-cyan/10 blur-[100px] pointer-events-none" />
        
        <div className="glass-panel h-full w-full overflow-hidden p-6 relative z-10">
          <Routes>
            <Route path="/console" element={<AgentConsole />} />
            <Route path="/recruiter" element={<RecruiterDashboard />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<SystemSettings />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default App
