
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../../types';
import { apiService } from '../../services/apiService';
import { CONFIG } from '../../constants';

interface CrashGameProps {
  user: User;
  onUpdateUser: () => void;
}

const CrashGame: React.FC<CrashGameProps> = ({ user, onUpdateUser }) => {
  const [betAmount, setBetAmount] = useState<number>(CONFIG.MIN_BET);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [gameStatus, setGameStatus] = useState<'IDLE' | 'RUNNING' | 'CRASHED'>('IDLE');
  const [currentBetId, setCurrentBetId] = useState<string | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [crashAt, setCrashAt] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startGame = async () => {
    setError(null);
    
    if (user.AccountStatus !== 'ACTIVE') {
      setError("ACCOUNT NOT VERIFIED. Please wait for an administrator to activate your account.");
      return;
    }

    if (betAmount < CONFIG.MIN_BET) {
      setError(`Minimum bet is ${CONFIG.MIN_BET} ETB`);
      return;
    }

    const response = await apiService.submitBet({ amount: betAmount, game: 'crash' });
    if (!response.success) {
      setError(response.message || "Failed to place bet");
      return;
    }

    onUpdateUser();
    setCurrentBetId(response.betId!);
    setMultiplier(1.0);
    setGameStatus('RUNNING');
    
    // Determine crash point
    const newCrashAt = 1.0 + Math.random() * (Math.random() > 0.8 ? 10 : 3);
    setCrashAt(newCrashAt);

    timerRef.current = window.setInterval(() => {
      setMultiplier(prev => {
        const next = prev + 0.01 + (prev * 0.002);
        if (next >= newCrashAt) {
          handleCrash(newCrashAt);
          return newCrashAt;
        }
        return next;
      });
    }, 50);
  };

  const handleCrash = (final: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameStatus('CRASHED');
    setHistory(prev => [final, ...prev].slice(0, 5));
    
    if (currentBetId) {
      apiService.resolveBet(currentBetId, 'LOST');
      setCurrentBetId(null);
      onUpdateUser();
    }
    
    setTimeout(() => {
      setGameStatus('IDLE');
      setMultiplier(1.0);
    }, 3000);
  };

  const cashOut = async () => {
    if (gameStatus !== 'RUNNING' || !currentBetId) return;

    const response = await apiService.cashOut({ betId: currentBetId, multiplier });
    if (response.success) {
      setCurrentBetId(null);
      onUpdateUser();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black font-orbitron text-cyan-400 tracking-tighter shadow-cyan-500/20">CRASH</h2>
        <div className="flex gap-2">
          {history.map((h, i) => (
            <span key={i} className={`text-[10px] font-black px-2 py-1 rounded border ${h > 2 ? 'text-green-400 border-green-900/50 bg-green-500/5' : 'text-red-400 border-red-900/50 bg-red-500/5'}`}>
              {h.toFixed(2)}x
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Game Area */}
        <div className="md:col-span-2 glass-panel rounded-2xl overflow-hidden aspect-video flex flex-col items-center justify-center relative border border-cyan-900/20 shadow-inner">
          {/* Grid Background Effect */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(34, 211, 238, 0.4) 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}></div>

          <div className="text-center relative z-10">
            <h3 className={`text-7xl md:text-8xl font-black font-orbitron tracking-tighter transition-all duration-75 ${gameStatus === 'CRASHED' ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              {multiplier.toFixed(2)}<span className="text-4xl">x</span>
            </h3>
            <p className={`mt-2 font-black tracking-widest uppercase text-xs ${gameStatus === 'CRASHED' ? 'text-red-400' : 'text-cyan-400/50'}`}>
              {gameStatus === 'CRASHED' ? 'CRASHED!' : gameStatus === 'RUNNING' ? 'ROCKET FLYING...' : 'WAITING FOR BETS'}
            </p>
          </div>

          {/* Particle Animation (CSS based for simplicity) */}
          {gameStatus === 'RUNNING' && (
            <div className="absolute bottom-1/4 animate-bounce">
              <i className="fa-solid fa-rocket text-cyan-500 text-4xl rotate-[-45deg] neon-text-cyan shadow-[0_0_20px_rgba(34,211,238,0.8)]"></i>
            </div>
          )}

          {/* Verification Lockout Overlay */}
          {user.AccountStatus !== 'ACTIVE' && (
            <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500 flex items-center justify-center text-yellow-500 mb-4 animate-pulse">
                <i className="fa-solid fa-shield-halved text-2xl"></i>
              </div>
              <h3 className="text-lg font-black font-orbitron text-yellow-500 uppercase tracking-widest mb-2">VERIFICATION REQUIRED</h3>
              <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                Your account is currently pending administrator verification. New players must be manually approved before starting.
              </p>
            </div>
          )}
        </div>

        {/* Control Area */}
        <div className="glass-panel rounded-2xl p-6 border border-cyan-900/20 flex flex-col justify-between shadow-xl">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-2 block">Bet Amount</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={betAmount}
                  onChange={(e) => setBetAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  disabled={gameStatus === 'RUNNING' || user.AccountStatus !== 'ACTIVE'}
                  className="w-full bg-[#0b0e14] border border-cyan-900/30 rounded-xl px-4 py-3 font-orbitron text-cyan-400 focus:outline-none focus:border-cyan-500 text-sm"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-600">ETB</span>
              </div>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {[10, 50, 100, 500].map(val => (
                  <button 
                    key={val}
                    onClick={() => setBetAmount(val)}
                    disabled={gameStatus === 'RUNNING' || user.AccountStatus !== 'ACTIVE'}
                    className="text-[10px] font-black bg-white/5 border border-white/5 py-1.5 rounded hover:bg-white/10 transition-colors uppercase"
                  >
                    +{val}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-red-500 text-[10px] font-black uppercase text-center bg-red-500/10 p-2 rounded">{error}</p>}

            {gameStatus === 'RUNNING' && currentBetId ? (
              <button 
                onClick={cashOut}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-4 rounded-xl font-orbitron flex flex-col items-center justify-center transition-all active:scale-95 shadow-lg shadow-cyan-500/20"
              >
                <span className="text-xs uppercase tracking-widest">CASH OUT</span>
                <span className="text-xl">{(betAmount * multiplier).toFixed(2)} ETB</span>
              </button>
            ) : (
              <button 
                onClick={startGame}
                disabled={gameStatus === 'RUNNING' || gameStatus === 'CRASHED' || user.AccountStatus !== 'ACTIVE'}
                className={`w-full font-black py-4 rounded-xl font-orbitron tracking-widest transition-all active:scale-95 ${
                  gameStatus === 'RUNNING' || gameStatus === 'CRASHED' || user.AccountStatus !== 'ACTIVE'
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5'
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 shadow-lg shadow-cyan-500/10'
                }`}
              >
                {user.AccountStatus !== 'ACTIVE' ? 'LOCKED' : 'PLACE BET'}
              </button>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-white/5 space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-black">
              <span className="text-gray-500 tracking-widest">Balance</span>
              <span className="text-cyan-400">{user.Balance.toFixed(2)} ETB</span>
            </div>
            <div className="flex justify-between text-[10px] uppercase font-black">
              <span className="text-gray-500 tracking-widest">Max Win</span>
              <span className="text-white">100,000 ETB</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrashGame;
