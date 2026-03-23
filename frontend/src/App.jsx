import { useState, useEffect } from 'react'

const MONITOR_URL = import.meta.env.VITE_MONITOR_URL || 'http://localhost:8000'

function App() {
  const [logs, setLogs] = useState([])
  const [alerts, setAlerts] = useState([])
  const [stats, setStats] = useState({ total_logs: 0, failed_attempts: 0, total_alerts: 0 })

  const fetchData = async () => {
    try {
      const [logsRes, alertsRes, statsRes] = await Promise.all([
        fetch(`${MONITOR_URL}/logs?limit=20`),
        fetch(`${MONITOR_URL}/alerts?limit=10`),
        fetch(`${MONITOR_URL}/stats`)
      ])

      if (logsRes.ok) setLogs(await logsRes.json())
      if (alertsRes.ok) setAlerts(await alertsRes.json())
      if (statsRes.ok) setStats(await statsRes.json())
    } catch (err) {
      console.error("Error fetching data: ", err)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-6 font-sans">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">System Monitor</h1>
        <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm font-medium text-gray-600">Live</span>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center shadow-lg transition-transform hover:scale-[1.02]">
          <div className="flex-1">
             <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Logs</h2>
             <p className="mt-2 text-4xl font-extrabold text-blue-600">{stats.total_logs}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center shadow-lg transition-transform hover:scale-[1.02]">
          <div className="flex-1">
             <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Failed Auth</h2>
             <p className="mt-2 text-4xl font-extrabold text-yellow-500">{stats.failed_attempts}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center shadow-lg transition-transform hover:scale-[1.02]">
           <div className="flex-1">
             <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Alerts Generated</h2>
             <p className="mt-2 text-4xl font-extrabold text-red-600">{stats.total_alerts}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Logs Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800">Recent Activity</h2>
          </div>
          <div className="overflow-y-auto flex-1 p-0">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-white sticky top-0 shadow-sm">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 text-sm">
                {logs.map((L) => (
                  <tr key={L.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{new Date(L.timestamp).toLocaleTimeString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{L.user}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{L.action}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${L.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {L.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-400">Waiting for logs...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Alerts */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-4 bg-red-50 border-b border-red-100 flex items-center space-x-2">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <h2 className="text-lg font-bold text-red-800">Security Alerts</h2>
          </div>
          <div className="overflow-y-auto flex-1 p-4 space-y-4 bg-gray-50/30">
            {alerts.map((A) => (
              <div key={A.id} className="bg-white border border-red-200 shadow-sm p-4 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-red-700 flex items-center space-x-1">
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                     <span>{A.user}</span>
                  </span>
                  <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">{new Date(A.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{A.description}</p>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2 py-8">
                 <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                 <p>No alerts detected</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
