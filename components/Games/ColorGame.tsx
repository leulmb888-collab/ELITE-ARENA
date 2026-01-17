
import React, { useState } from 'react';
import { User } from '../../types';
import { apiService } from '../../services/apiService';
import { CONFIG } from '../../constants';

const COLORS = [
  { id: 'red', name: 'Red', multiplier: 2, class: 'bg-red-500' },
  { id: 'green', name: 'Green', multiplier: 3, class: 'bg-green-500' },
  { id: 'blue', name: 'Blue', multiplier: 2, class: 'bg-blue-500' },
  { id: 'yellow', name: 'Yellow', multiplier: 5, class: 'bg-yellow-400' },
  { id: 'purple', name: 'Purple', multiplier: 10, class: 'bg-purple-500' },
  { id: 'pink', name: 'Pink', multiplier: 50, class: 'bg-pink-500' }
];

interface ColorGameProps {
  user: User;
  onUpdateUser: () => void;
}

const ColorGame: React.FC<ColorGameProps> = ({ user, onUpdateUser }) => {
  const [betAmount, setBetAmount] = useState<number>(CONFIG.MIN_BET);
  const [selectedColor, setSelectedColor] = useState<string>('red');
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [resultColor, setResultColor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const spin = async () => {
    setError(null);
    if (user.AccountStatus !== 'ACTIVE') {
      setError("ACCOUNT NOT VERIFIED.");
      return;
    }
    if (betAmount < CONFIG.MIN_BET) {
      setError(`Minimum bet is ${CONFIG.MIN_BET} ETB`);
      return;
    }

    const response = await apiService.submitBet({ amount: betAmount, game: 'color' });
    if (!response.success) {
      setError(response.message || "Failed to place bet");
      return;
    }

    onUpdateUser();
    setIsSpinning(true);
    setResultColor(null);

    // Simulate spin duration
    setTimeout(async () => {
      const winner = COLORS[Math.floor(Math.random() * COLORS.length)];
      setResultColor(winner.id);
      setIsSpinning(false);

      if (winner.id === selectedColor) {
        await apiService.resolveBet(response.betId!, 'WON', winner.multiplier);
      } else {
        await apiService.resolveBet(response.betId!, 'LOST');
      }
      onUpdateUser();
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-black font-orbitron text-purple-400">COLOR WHEEL</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
        {/* Verification Lockout Overlay */}
        {user.AccountStatus !== 'ACTIVE' && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center p-8 text-center border border-yellow-500/30">
            <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500 flex items-center justify-center text-yellow-500 mb-4 animate-pulse">
              <i className="fa-solid fa-lock text-2xl"></i>
            </div>
            <h3 className="text-lg font-black font-orbitron text-yellow-500 uppercase tracking-widest mb-2">VERIFICATION REQUIRED</h3>
            <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
              New accounts must be manually verified. Please wait for an admin to approve your profile.
            </p>
          </div>
        )}

        {/* Wheel Display */}
        <div className="glass-panel rounded-2xl p-8 flex flex-col items-center justify-center border border-purple-900/20 min-h-[400px]">
          <div className={`relative w-64 h-64 rounded-full border-8 border-[#0b0e14] shadow-2xl overflow-hidden ${isSpinning ? 'animate-spin' : ''}`}>
             <div className="absolute inset-0 flex flex-wrap">
               {COLORS.map(c => (
                 <div key={c.id} className={`w-1/2 h-1/3 ${c.class} border border-[#0b0e14]/20 flex items-center justify-center`}>
                    <span className="text-[10px] font-black text-black/50 rotate-[-45deg]">{c.multiplier}x</span>
                 </div>
               ))}
             </div>
             {/* Result Overlay */}
             {resultColor && !isSpinning && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10">
                   <div className={`w-32 h-32 rounded-full ${COLORS.find(c => c.id === resultColor)?.class} flex items-center justify-center border-4 border-white shadow-xl`}>
                      <span className="text-white font-black text-2xl">{resultColor.toUpperCase()}</span>
                   </div>
                </div>
             )}
          </div>
          
          <div className="mt-8 text-center">
             <p className="text-sm text-gray-500 uppercase font-bold tracking-widest">
               {isSpinning ? 'SPINNING...' : resultColor ? `Result: ${resultColor.toUpperCase()}` : 'PICK A COLOR & SPIN'}
             </p>
          </div>
        </div>

        {/* Betting Controls */}
        <div className="glass-panel rounded-2xl p-6 border border-purple-900/20">
          <div className="space-y-6">
            <div>
              <label className="text-xs text-gray-500 uppercase font-bold mb-3 block">1. Select Color</label>
              <div className="grid grid-cols-3 gap-2">
                {COLORS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedColor(c.id)}
                    disabled={isSpinning || user.AccountStatus !== 'ACTIVE'}
                    className={`relative p-4 rounded-xl border-2 transition-all ${
                      selectedColor === c.id 
                        ? 'border-white scale-105 shadow-lg' 
                        : 'border-transparent opacity-60 hover:opacity-100'
                    } ${c.class}`}
                  >
                    <span className="text-white font-black text-xs drop-shadow-md">{c.multiplier}x</span>
                    {selectedColor === c.id && (
                      <div className="absolute -top-1 -right-1 bg-white text-black w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                        <i className="fa-solid fa-check"></i>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">2. Bet Amount</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={betAmount}
                  onChange={(e) => setBetAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  disabled={isSpinning || user.AccountStatus !== 'ACTIVE'}
                  className="w-full bg-[#0b0e14] border border-purple-900/30 rounded-xl px-4 py-3 font-orbitron text-purple-400 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold uppercase">{error}</p>}

            <button 
              onClick={spin}
              disabled={isSpinning || user.AccountStatus !== 'ACTIVE'}
              className={`w-full font-black py-4 rounded-xl font-orbitron tracking-widest transition-all ${
                isSpinning || user.AccountStatus !== 'ACTIVE'
                  ? 'bg-gray-800 text-gray-500' 
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:scale-[1.02] active:scale-95 shadow-lg shadow-purple-500/20'
              }`}
            >
              {isSpinning ? 'SPINNING...' : 'SPIN WHEEL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorGame;
