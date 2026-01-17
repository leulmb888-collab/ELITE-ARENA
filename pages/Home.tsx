
import React, { useEffect, useState } from 'react';
import { User, UserStats } from '../types';
import { GAMES, CONFIG } from '../constants';
import { apiService } from '../services/apiService';

interface HomeProps {
  user: User | null;
  onNavigate: (view: any) => void;
}

const Home: React.FC<HomeProps> = ({ user, onNavigate }) => {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (user) {
      apiService.getUserStats(user.ID).then(setStats);
    }
  }, [user]);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Verification Warning */}
      {user && user.AccountStatus === 'INACTIVE' && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center gap-4 animate-pulse">
          <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center text-black shrink-0">
             <i className="fa-solid fa-user-clock"></i>
          </div>
          <div>
            <h4 className="text-sm font-black font-orbitron text-yellow-500">VERIFICATION PENDING</h4>
            <p className="text-xs text-gray-400">An administrator must manually verify your profile before you can place bets. This usually takes 5-10 minutes.</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-[#111827] to-[#0b0e14] border border-cyan-900/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[100px] rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-black font-orbitron mb-2">
            WELCOME TO <span className="text-cyan-400">ELITE ARENA</span>
          </h1>
          <p className="text-gray-400 max-w-xl text-sm leading-relaxed">
            Ethiopia's premier destination for high-stakes arcade games. Play Crash, Color Wheel, and Keno with instant ETB payouts.
          </p>
          
          {!user ? (
            <div className="mt-8 flex gap-4">
              <button 
                onClick={() => onNavigate('REGISTER')}
                className="bg-cyan-500 hover:bg-cyan-400 text-black font-black px-8 py-3 rounded-lg transition-transform active:scale-95 font-orbitron tracking-widest text-sm"
              >
                JOIN NOW
              </button>
              <button 
                onClick={() => onNavigate('LOGIN')}
                className="border border-cyan-500/50 hover:border-cyan-400 text-cyan-400 font-bold px-8 py-3 rounded-lg transition-transform active:scale-95 text-sm"
              >
                SIGN IN
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Wagered" value={`${stats?.totalWagered.toFixed(0) || 0} ETB`} icon="fa-coins text-yellow-500" />
              <StatCard label="Total Won" value={`${stats?.totalWon.toFixed(0) || 0} ETB`} icon="fa-crown text-cyan-400" />
              <StatCard label="Profit" value={`${stats?.profitLoss.toFixed(0) || 0} ETB`} icon="fa-chart-line text-green-400" />
              <StatCard label="Win Rate" value={`${stats?.winRate.toFixed(1) || 0}%`} icon="fa-bullseye text-pink-500" />
            </div>
          )}
        </div>
      </div>

      {/* Quick Access Games */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold font-orbitron flex items-center gap-2">
            <span className="w-1 h-6 bg-cyan-500 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]"></span>
            FEATURED GAMES
          </h2>
          <button onClick={() => onNavigate('GAMES')} className="text-cyan-400 text-xs font-black uppercase tracking-widest hover:underline">VIEW ALL</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GAMES.map(game => (
            <button 
              key={game.id}
              onClick={() => onNavigate(game.id.toUpperCase())}
              className={`group relative overflow-hidden rounded-xl border border-white/5 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
              <div className="p-6 relative z-10 text-left h-full flex flex-col justify-between">
                <div>
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 bg-white/5 border border-white/10 text-white shadow-xl`}>
                    {game.icon}
                  </div>
                  <h3 className="text-xl font-bold font-orbitron mb-2">{game.name}</h3>
                  <p className="text-sm text-gray-400 mb-6">{game.description}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Min Bet: {CONFIG.MIN_BET} ETB</span>
                  <div className="bg-white/10 px-4 py-2 rounded-lg group-hover:bg-cyan-500 group-hover:text-black transition-all">
                    <i className="fa-solid fa-play text-xs"></i>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 border-t border-white/5">
        <TrustCard icon="fa-bolt" title="Fast Payments" desc="Instant withdrawals to Telebirr and CBE Birr." />
        <TrustCard icon="fa-shield-halved" title="Secure & Fair" desc="Provably fair gaming with SSL protection." />
        <TrustCard icon="fa-headset" title="24/7 Support" desc="Active local support via Telegram & Phone." />
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon }: any) => (
  <div className="bg-white/5 border border-white/5 p-4 rounded-xl backdrop-blur-sm">
    <div className="flex items-center gap-2 mb-1">
      <i className={`fa-solid ${icon} text-[10px]`}></i>
      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest leading-none">{label}</p>
    </div>
    <p className="text-base font-black font-orbitron">{value}</p>
  </div>
);

const TrustCard = ({ icon, title, desc }: any) => (
  <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-500/20">
      <i className={`fa-solid ${icon} text-cyan-400`}></i>
    </div>
    <div>
      <h4 className="font-bold text-sm mb-0.5">{title}</h4>
      <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
    </div>
  </div>
);

export default Home;
