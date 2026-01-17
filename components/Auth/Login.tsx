
import React, { useState } from 'react';
import { apiService } from '../../services/apiService';

interface LoginProps {
  onLogin: (user: any) => void;
  onSwitch: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onSwitch }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await apiService.login({ username, password });
      if (res.success) {
        onLogin(res.user);
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12">
      <div className="glass-panel p-8 rounded-2xl border border-cyan-900/20 shadow-2xl">
        <h2 className="text-3xl font-black font-orbitron mb-8 text-center text-cyan-400 tracking-tight">WELCOME BACK</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Username</label>
            <div className="relative">
              <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-sm"></i>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#0b0e14] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-cyan-500 text-sm"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Password</label>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-sm"></i>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0b0e14] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-cyan-500 text-sm"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-cyan-500 text-black font-black py-4 rounded-xl font-orbitron hover:bg-cyan-400 active:scale-95 transition-all shadow-lg shadow-cyan-500/20"
          >
            {loading ? 'AUTHENTICATING...' : 'SIGN IN'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Don't have an account? <button onClick={onSwitch} className="text-cyan-400 font-bold hover:underline">Register Now</button>
        </p>
      </div>
    </div>
  );
};

export default Login;
