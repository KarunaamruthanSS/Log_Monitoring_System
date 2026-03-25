import { useState, useEffect, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Cell
} from 'recharts'
import {
  Shield, Activity, AlertTriangle, Database, Clock, User,
  CheckCircle2, AlertCircle, RefreshCw, Trash2, Info
} from 'lucide-react'

const MONITOR_URL = import.meta.env.VITE_MONITOR_URL && !import.meta.env.VITE_MONITOR_URL.includes('localhost')
  ? import.meta.env.VITE_MONITOR_URL
  : `http://${window.location.hostname}:8000`

function App() {
  const [logs, setLogs] = useState([])
  const [alerts, setAlerts] = useState([])
  const [stats, setStats] = useState({ total_logs: 0, failed_attempts: 0, total_alerts: 0 })
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [logsRes, alertsRes, statsRes] = await Promise.all([
        fetch(`${MONITOR_URL}/logs?limit=50`),
        fetch(`${MONITOR_URL}/alerts?limit=10`),
        fetch(`${MONITOR_URL}/stats`)
      ])

      const logsData = await logsRes.json()
      const alertsData = await alertsRes.json()
      const statsData = await statsRes.json()

      setLogs(logsData)
      setAlerts(alertsData)
      setStats(statsData)
      setLoading(false)
    } catch (err) {
      console.error("Error fetching data: ", err)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 2000)
    return () => clearInterval(interval)
  }, [])

  // Process data for Activity Chart (Log counts bucketed by time)
  const activityData = useMemo(() => {
    if (!logs.length) return []
    // Group logs by 1-minute intervals (or 10-second for live feel)
    const buckets = {}
    logs.forEach(log => {
      const date = new Date(log.timestamp)
      const timeStr = `${date.getHours()}:${date.getMinutes()}:${Math.floor(date.getSeconds() / 10) * 10}`
      buckets[timeStr] = (buckets[timeStr] || 0) + 1
    })
    return Object.entries(buckets).map(([time, count]) => ({ time, count })).reverse().slice(-10)
  }, [logs])

  // Process data for Alert Distribution
  const alertDistData = useMemo(() => {
    const userAlerts = {}
    alerts.forEach(a => {
      userAlerts[a.user] = (userAlerts[a.user] || 0) + 1
    })
    return Object.entries(userAlerts).map(([user, count]) => ({ user, count }))
  }, [alerts])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-8">

        {/* Top Navigation / Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-800 pb-8">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 p-2.5 rounded-lg shadow-lg shadow-blue-900/20">
              <Shield className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
                Nexus Sentinel <span className="text-slate-500 font-medium text-lg">| Security Analytics</span>
              </h1>
              <p className="text-slate-500 text-sm font-medium">Enterprise Log Monitoring & Threat Detection</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Engine Online</span>
              </div>
              <div className="w-px h-4 bg-slate-800"></div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">v1.2.4-STABLE</span>
            </div>
            <button onClick={fetchData} className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors">
              <RefreshCw className={`w-4 h-4 text-slate-400 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            </button>
          </div>
        </header>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-stats flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Total Transmissions</p>
              <h2 className="text-4xl font-black text-white tabular-nums">{stats.total_logs}</h2>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Healthy flow detected</span>
              </div>
            </div>
            <div className="bg-slate-800 p-2 rounded-lg text-slate-400">
              <Database className="w-5 h-5" />
            </div>
          </div>

          <div className="card-stats flex justify-between items-start border-l-4 border-l-amber-500">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Failed Contexts</p>
              <h2 className="text-4xl font-black text-amber-500 tabular-nums">{stats.failed_attempts}</h2>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Potential security risk</span>
              </div>
            </div>
            <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="card-stats flex justify-between items-start border-l-4 border-l-rose-500">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Critical Alerts</p>
              <h2 className="text-4xl font-black text-rose-500 tabular-nums">{stats.total_alerts}</h2>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Immediate response required</span>
              </div>
            </div>
            <div className="bg-rose-500/10 p-2 rounded-lg text-rose-500">
              <Shield className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-analytics p-6">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-500" />
                Live Ingestion Frequency
              </h3>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Per 10s Window</span>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ stroke: '#334155' }} />
                  <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-analytics p-6">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <Shield className="w-4 h-4 text-rose-500" />
                Threat Vector Distribution
              </h3>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Risk by Identity</span>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alertDistData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="user" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {alertDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#f43f5e' : '#fbbf24'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Main Activity Table */}
          <div className="lg:col-span-8 card-analytics">
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                Transmission Stream
              </h3>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 rounded-full border border-slate-800">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-Time</span>
              </div>
            </div>
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left">
                <thead className="bg-slate-900 sticky top-0 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Timestamp</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Identity</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Operation</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {logs.map((L) => (
                    <tr key={L.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-slate-400">
                        {new Date(L.timestamp).toLocaleTimeString([], { hour12: false })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-sm text-white">
                        {L.user}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs text-slate-500 flex items-center gap-2">
                          <Info className="w-3 h-3" />
                          {L.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`status-badge ${L.status === 'SUCCESS' ? 'status-success' : 'status-error'}`}>
                          {L.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-20 text-center opacity-40">
                        <RefreshCw className="w-8 h-8 mx-auto mb-4 animate-spin" />
                        <p className="font-bold text-sm">Synchronizing data stream...</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Alert Panel */}
          <div className="lg:col-span-4 card-analytics border-rose-500/20">
            <div className="px-6 py-4 border-b border-rose-500/10 bg-rose-500/5 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2 text-rose-500">
                <AlertCircle className="w-4 h-4" />
                Vulnerability Log
              </h3>
              <span className="text-[10px] font-black bg-rose-500 text-white px-2 py-0.5 rounded-full">LIVE</span>
            </div>
            <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
              {alerts.map((A) => (
                <div key={A.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-rose-500 opacity-60"></div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-sm text-rose-500 flex items-center gap-2">
                      <User className="w-3.5 h-3.5" />
                      {A.user}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {new Date(A.timestamp).toLocaleTimeString([], { hour12: false })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {A.description}
                  </p>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="py-20 text-center opacity-30">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-4" />
                  <p className="font-bold text-sm uppercase tracking-widest">No Active Exploits</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-900 border-t border-slate-800">
              <button className="w-full flex items-center justify-center gap-2 py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 rounded-lg transition-all active:scale-[0.98]">
                <Trash2 className="w-3.5 h-3.5" />
                Purge Security Log
              </button>
            </div>
          </div>

        </div>

        {/* System Footer */}
        <footer className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Shield className="w-4 h-4 text-slate-600" />
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">© 2024 Sentinel Defence Systems</p>
          </div>
          <div className="flex items-center gap-8 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            <a href="#" className="hover:text-blue-500 transition-colors">Documentation</a>
            <a href="#" className="hover:text-blue-500 transition-colors">Incident Response</a>
            <a href="#" className="hover:text-blue-500 transition-colors">System Health</a>
          </div>
        </footer>

      </div>
    </div>
  )
}

export default App
