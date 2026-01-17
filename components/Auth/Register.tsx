
import React, { useState } from 'react';
import { apiService } from '../../services/apiService';

interface RegisterProps {
  onRegister: (user: any) => void;
  onSwitch: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegister, onSwitch }) => {
  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    email: '',
    password: '',
    confirm: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirm) {
      setError('Passwords do not match');
      return;
    }

    if (formData.phone.length < 10) {
      setError('Invalid phone number');
      return;
    }

    setLoading(true);
    try {
      const res = await apiService.register(formData);
      if (res.success) {
        onRegister(res.user);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError('Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="glass-panel p-8 rounded-2xl border border-cyan-900/20 shadow-2xl">
        <h2 className="text-3xl font-black font-orbitron mb-2 text-center text-cyan-400 tracking-tight">JOIN THE ELITE</h2>
        <p className="text-gray-500 text-xs text-center mb-8 uppercase tracking-widest font-bold">Start your winning streak</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Username" 
            type="text" 
            icon="fa-user" 
            placeholder="Choose unique username"
            value={formData.username}
            onChange={(val) => setFormData({...formData, username: val})}
          />
          <Input 
            label="Phone Number" 
            type="tel" 
            icon="fa-phone" 
            placeholder="09..."
            value={formData.phone}
            onChange={(val) => setFormData({...formData, phone: val})}
          />
          <Input 
            label="Email (Optional)" 
            type="email" 
            icon="fa-envelope" 
            placeholder="email@example.com"
            value={formData.email}
            onChange={(val) => setFormData({...formData, email: val})}
          />
          <Input 
            label="Password" 
            type="password" 
            icon="fa-lock" 
            placeholder="Min 6 characters"
            value={formData.password}
            onChange={(val) => setFormData({...formData, password: val})}
          />
          <Input 
            label="Confirm Password" 
            type="password" 
            icon="fa-shield" 
            placeholder="Repeat password"
            value={formData.confirm}
            onChange={(val) => setFormData({...formData, confirm: val})}
          />

          {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-cyan-500 text-black font-black py-4 rounded-xl font-orbitron hover:bg-cyan-400 active:scale-95 transition-all mt-4"
          >
            {loading ? 'CREATING ACCOUNT...' : 'REGISTER'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account? <button onClick={onSwitch} className="text-cyan-400 font-bold hover:underline">Sign In</button>
        </p>
      </div>
    </div>
  );
};

const Input = ({ label, type, icon, placeholder, value, onChange }: any) => (
  <div>
    <label className="text-xs text-gray-500 uppercase font-bold mb-1.5 block">{label}</label>
    <div className="relative">
      <i className={`fa-solid ${icon} absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-sm`}></i>
      <input 
        type={type} 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0b0e14] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-cyan-500 text-sm"
        placeholder={placeholder}
        required={type !== 'email'}
      />
    </div>
  </div>
);

export default Register;
