
import React from 'react';
import { GAMES } from '../constants';

interface GamesPageProps {
  onNavigate: (view: any) => void;
}

const GamesPage: React.FC<GamesPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      <div className="text-center md:text-left">
        <h2 className="text-3xl font-black font-orbitron text-cyan-400 mb-2">ARCADE GAMES</h2>
        <p className="text-gray-500 uppercase text-xs font-bold tracking-widest">Pick your arena and multiply your ETB</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {GAMES.map(game => (
          <div 
            key={game.id}
            onClick={() => onNavigate(game.id.toUpperCase())}
            className="group relative cursor-pointer"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-10 transition-all rounded-2xl blur-xl`}></div>
            <div className="relative glass-panel rounded-2xl p-8 border border-white/5 h-full flex flex-col items-center text-center transition-all group-hover:-translate-y-2 group-hover:border-white/20">
              <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-6 text-white text-4xl group-hover:scale-110 transition-transform">
                {game.icon}
              </div>
              <h3 className="text-2xl font-black font-orbitron mb-3">{game.name}</h3>
              <p className="text-gray-400 text-sm mb-8">{game.description}</p>
              
              <div className="mt-auto w-full">
                 <button className={`w-full py-4 rounded-xl font-black font-orbitron tracking-widest bg-white/5 border border-white/10 group-hover:bg-cyan-500 group-hover:text-black transition-all`}>
                    PLAY NOW
                 </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GamesPage;
