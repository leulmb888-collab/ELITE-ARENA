
import React, { useEffect, useState } from 'react';
import { User, Bet } from '../types';
import { apiService } from '../services/apiService';

interface ProfileProps {
  user: User;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onLogout }) => {
  const [bets, setBets] = useState<Bet[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    apiService.getBets(user.ID).then(setBets);
    apiService.getUserStats(user.ID).then(setStats);
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="glass-panel p-8 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-8">
        <div className="w-24 h-24 rounded-full bg-cyan-900/50 flex items-center justify-center text-3xl font-black text-cyan-400 border-2 border-cyan-400/30">
          {user.Username[0].toUpperCase()}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl font-black font-orbitron">{user.Username}</h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Player ID: {user.ID}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
             <div className="flex items-center gap-2 text-gray-400 text-sm">
                <i className="fa-solid fa-phone"></i> {user.Phone}
             </div>
             <div className="flex items-center gap-2 text-gray-400 text-sm">
                <i className="fa-solid fa-calendar"></i> Joined {new Date(user.CreatedAt).toLocaleDateString()}
             </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
           <button onClick={onLogout} className="px-8 py-3 bg-red-500/10 text-red-400 font-bold rounded-xl border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">
             LOGOUT
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Statistics */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold font-orbitron flex items-center gap-2">
            <span className="w-1 h-6 bg-cyan-500 rounded-full"></span>
            ACCOUNT STATS
          </h3>
          <div className="grid grid-cols-2 gap-4">
             <div className="glass-panel p-6 rounded-2xl border border-white/5">
                <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Total Bets</p>
                <p className="text-2xl font-black font-orbitron">{stats?.totalBets || 0}</p>
             </div>
             <div className="glass-panel p-6 rounded-2xl border border-white/5">
                <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Win Rate</p>
                <p className="text-2xl font-black font-orbitron text-green-400">{stats?.winRate.toFixed(1) || 0}%</p>
             </div>
             <div className="glass-panel p-6 rounded-2xl border border-white/5 col-span-2">
                <p className="text-xs text-gray-500 font-bold mb-1 uppercase">Total Profit/Loss</p>
                <p className={`text-2xl font-black font-orbitron ${stats?.profitLoss >= 0 ? 'text-cyan-400' : 'text-red-400'}`}>
                  {stats?.profitLoss.toFixed(2) || 0} ETB
                </p>
             </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold font-orbitron flex items-center gap-2">
            <span className="w-1 h-6 bg-pink-500 rounded-full"></span>
            RECENT BETS
          </h3>
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
             <div className="max-h-[300px] overflow-y-auto">
                {bets.length > 0 ? bets.map(bet => (
                  <div key={bet.ID} className="p-4 border-b border-white/5 last:border-0 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm uppercase">{bet.Game}</p>
                      <p className="text-[10px] text-gray-500">{new Date(bet.CreatedAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <p className={`font-black ${bet.Status === 'WON' ? 'text-green-400' : 'text-red-400'}`}>
                         {bet.Status === 'WON' ? `+${bet.Payout.toFixed(0)}` : `-${bet.Amount.toFixed(0)}`} ETB
                       </p>
                       <p className="text-[10px] text-gray-500">{bet.Multiplier > 0 ? `${bet.Multiplier.toFixed(2)}x` : 'Lost'}</p>
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center text-gray-600 text-sm italic">No recent bets found</div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
