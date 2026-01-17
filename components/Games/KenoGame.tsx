
import React, { useState } from 'react';
import { User } from '../../types';
import { apiService } from '../../services/apiService';
import { CONFIG } from '../../constants';

interface KenoGameProps {
  user: User;
  onUpdateUser: () => void;
}

const KenoGame: React.FC<KenoGameProps> = ({ user, onUpdateUser }) => {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [betAmount, setBetAmount] = useState<number>(CONFIG.MIN_BET);
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const toggleNumber = (num: number) => {
    if (isPlaying || user.AccountStatus !== 'ACTIVE') return;
    setSelectedNumbers(prev => {
      if (prev.includes(num)) return prev.filter(n => n !== num);
      if (prev.length >= 10) return prev;
      return [...prev, num];
    });
  };

  const play = async () => {
    setError(null);
    if (user.AccountStatus !== 'ACTIVE') {
      setError("ACCOUNT NOT VERIFIED.");
      return;
    }
    if (selectedNumbers.length === 0) {
      setError("Select at least 1 number");
      return;
    }
    if (betAmount < CONFIG.MIN_BET) {
        setError(`Min bet ${CONFIG.MIN_BET} ETB`);
        return;
    }

    const response = await apiService.submitBet({ amount: betAmount, game: 'keno' });
    if (!response.success) {
      setError(response.message || "Failed");
      return;
    }

    onUpdateUser();
    setIsPlaying(true);
    setDrawnNumbers([]);

    // Draw 20 random numbers
    const newDraw: number[] = [];
    while (newDraw.length < 20) {
      const n = Math.floor(Math.random() * 80) + 1;
      if (!newDraw.includes(n)) newDraw.push(n);
    }

    // Delayed revealing of numbers
    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 100));
        setDrawnNumbers(prev => [...prev, newDraw[i]]);
    }

    const hits = newDraw.filter(n => selectedNumbers.includes(n)).length;
    const multiplierMap: any = { 0: 0, 1: 1, 2: 2, 3: 5, 4: 10, 5: 25, 6: 50, 7: 100, 8: 500, 9: 1000, 10: 10000 };
    const mult = multiplierMap[hits] || 0;

    if (mult > 0) {
        await apiService.resolveBet(response.betId!, 'WON', mult);
    } else {
        await apiService.resolveBet(response.betId!, 'LOST');
    }

    setIsPlaying(false);
    onUpdateUser();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="text-2xl font-black font-orbitron text-orange-400">KENO</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
        {/* Verification Lockout Overlay */}
        {user.AccountStatus !== 'ACTIVE' && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-8 text-center border border-yellow-500/30">
            <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500 flex items-center justify-center text-yellow-500 mb-4 animate-pulse">
              <i className="fa-solid fa-user-shield text-2xl"></i>
            </div>
            <h3 className="text-lg font-black font-orbitron text-yellow-500 uppercase tracking-widest mb-2">VERIFICATION REQUIRED</h3>
            <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
              Your account is pending verification. Access to games is granted only after an administrator reviews your profile.
            </p>
          </div>
        )}

        {/* Number Grid */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-4 border border-orange-900/20">
          <div className="grid grid-cols-10 gap-1.5">
            {Array.from({ length: 80 }, (_, i) => i + 1).map(num => {
              const isSelected = selectedNumbers.includes(num);
              const isDrawn = drawnNumbers.includes(num);
              const isHit = isSelected && isDrawn;

              return (
                <button
                  key={num}
                  onClick={() => toggleNumber(num)}
                  disabled={isPlaying || user.AccountStatus !== 'ACTIVE'}
                  className={`aspect-square rounded-md text-xs font-bold transition-all flex items-center justify-center border ${
                    isHit ? 'bg-green-500 border-green-400 text-white scale-110 shadow-lg z-10' :
                    isDrawn ? 'bg-orange-500/20 border-orange-400/50 text-orange-400' :
                    isSelected ? 'bg-cyan-500 border-cyan-400 text-black' :
                    'bg-white/5 border-white/5 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="glass-panel rounded-2xl p-6 border border-orange-900/20 flex flex-col gap-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-gray-500 uppercase font-bold">Your Picks</label>
              <span className="text-xs font-bold text-orange-400">{selectedNumbers.length}/10</span>
            </div>
            <div className="flex flex-wrap gap-1 min-h-[40px] p-2 bg-[#0b0e14] rounded-lg border border-white/5">
              {selectedNumbers.sort((a,b)=>a-b).map(n => (
                <span key={n} className="bg-cyan-500 text-black text-[10px] font-bold px-2 py-0.5 rounded">{n}</span>
              ))}
              {selectedNumbers.length === 0 && <span className="text-gray-600 text-[10px] italic">Pick numbers...</span>}
            </div>
            <button 
              onClick={() => setSelectedNumbers([])} 
              disabled={isPlaying || user.AccountStatus !== 'ACTIVE'}
              className="mt-2 text-[10px] text-gray-500 hover:text-white uppercase font-bold"
            >
              Clear Picks
            </button>
          </div>

          <div>
             <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Bet Amount</label>
             <input 
                type="number" 
                value={betAmount}
                onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
                disabled={isPlaying || user.AccountStatus !== 'ACTIVE'}
                className="w-full bg-[#0b0e14] border border-orange-900/30 rounded-xl px-4 py-3 font-orbitron text-orange-400 focus:outline-none"
             />
          </div>

          {error && <p className="text-red-500 text-xs font-bold uppercase">{error}</p>}

          <button 
            onClick={play}
            disabled={isPlaying || selectedNumbers.length === 0 || user.AccountStatus !== 'ACTIVE'}
            className={`w-full font-black py-4 rounded-xl font-orbitron tracking-widest transition-all ${
              isPlaying || user.AccountStatus !== 'ACTIVE'
                ? 'bg-gray-800 text-gray-500' 
                : 'bg-gradient-to-r from-orange-600 to-red-600 text-white hover:scale-[1.02] active:scale-95 shadow-lg shadow-orange-500/20'
            }`}
          >
            {isPlaying ? 'DRAWING...' : 'PLAY NOW'}
          </button>

          <div className="mt-auto pt-6 border-t border-white/5">
            <h4 className="text-[10px] font-black text-gray-500 uppercase mb-3">Payouts Table</h4>
            <div className="space-y-1">
               {[1, 2, 3, 5, 10].map(h => (
                 <div key={h} className="flex justify-between text-[10px] font-bold py-1 border-b border-white/5 last:border-0">
                    <span className="text-gray-400">{h} Hits</span>
                    <span className="text-orange-400">x{h*h}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KenoGame;
