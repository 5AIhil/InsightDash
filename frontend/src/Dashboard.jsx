import { useContext, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function Dashboard() {
  const { token, userRole, logout } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/data', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to fetch data');
        }
        
        const rawData = await response.json();
        // Format timestamp for display
        const formattedData = rawData.map(item => ({
          ...item,
          time: new Date(item.timestamp).toLocaleTimeString()
        })).reverse(); // Reverse if server returned descending but we want to plot L to R
        
        setData(formattedData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userRole === 'admin') {
      fetchData();
    } else {
      setLoading(false);
      setError('You do not have admin privileges to view this data.');
    }
  }, [token, userRole]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <nav className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-white tracking-tight">InsightDash</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">Role: <span className="text-blue-400 capitalize">{userRole}</span></span>
          <button 
            onClick={logout}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        <header>
          <h2 className="text-2xl font-bold text-white">Telemetry Overview</h2>
          <p className="text-slate-400 text-sm mt-1">Real-time device metrics</p>
        </header>

        {error ? (
          <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-400 shadow-sm flex items-start space-x-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="text-sm font-semibold text-red-300">Access Denied</h3>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center h-64 bg-slate-800/50 rounded-2xl border border-slate-700">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
              <h3 className="text-lg font-semibold text-white mb-6">Device Metric: dev-1</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="time" stroke="#94a3b8" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                      itemStyle={{ color: '#60a5fa', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="metricValue" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4, strokeWidth: 2, stroke: '#1e293b' }} activeDot={{ r: 6, fill: '#60a5fa', stroke: '#1e293b' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Latest Reading</h3>
                <p className="text-slate-400 text-sm">Last updated at {data[data.length - 1]?.time || 'N/A'}</p>
              </div>
              <div className="my-8">
                <div className="flex items-baseline space-x-2">
                  <span className="text-5xl font-bold text-white tracking-tight">{data[data.length - 1]?.metricValue || '--'}</span>
                  <span className="text-blue-400 font-medium">units</span>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-700">
                <div className="flex items-center space-x-2 text-emerald-400 text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  <span>System Optimal</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
