import { useState, useContext } from 'react';
import { AuthContext } from './AuthContext';

function Login() {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Login failed');
      } else {
        login(data.token);
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="w-full max-w-md p-8 space-y-6 bg-slate-800 rounded-2xl shadow-xl border border-slate-700/50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">InsightDash</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to access telemetry</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <div className="p-3 text-sm text-red-400 bg-red-400/10 rounded-lg">{error}</div>}
          
          <div>
            <label className="block text-sm font-medium text-slate-300">Username</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 mt-1 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-white transition-all"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300">Password</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 mt-1 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-white transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button
            type="submit"
            className="w-full px-4 py-2 text-white font-medium bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-500/50 transition-colors"
          >
            Sign In
          </button>
        </form>
        
        <div className="text-xs text-center text-slate-500 mt-4">
          <p>Demo accounts: admin/admin, user/user</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
