
import React, { useEffect, useState } from 'react';
import { User } from '../../types';
import { apiService } from '../../services/apiService';

const Leaderboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    apiService.getLeaderboard().then(setUsers);
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">HALL OF FAME</h2>
        <p className="text-gray-500 text-sm">The elite high rollers of the arena</p>
      </div>

      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-2 space-y-1">
          {users.map((u, i) => (
            <div 
              key={u.ID} 
              className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                i === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-transparent border border-yellow-500/20' :
                i === 1 ? 'bg-gradient-to-r from-gray-400/10 to-transparent' :
                i === 2 ? 'bg-gradient-to-r from-orange-500/10 to-transparent' : 'bg-white/5'
              }`}
            >
              <div className="w-8 flex items-center justify-center font-black italic text-xl">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
              </div>
              
              <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center font-bold text-gray-400 border border-white/5">
                {u.Username[0]}
              </div>

              <div className="flex-1">
                <p className="font-bold text-gray-200">{u.Username}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{u.ID}</p>
              </div>

              <div className="text-right">
                <p className="text-sm font-black text-cyan-400">{u.Balance.toLocaleString()} ETB</p>
                <p className="text-[10px] text-gray-500">BALANCE</p>
              </div>
            </div>
          ))}

          {users.length === 0 && (
            <div className="py-20 text-center text-gray-600 font-bold italic">No players on the board yet...</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
