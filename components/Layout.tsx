
import React from 'react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  currentView: string;
  onNavigate: (view: any) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, currentView, onNavigate, onLogout }) => {
  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-64 flex flex-col transition-all duration-300">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 glass-panel border-r border-cyan-900/30 flex-col z-50">
        <div className="p-6">
          <h1 className="text-2xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 tracking-tighter">
            ELITE ARENA
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          <NavItem active={currentView === 'HOME'} onClick={() => onNavigate('HOME')} icon="fa-home" label="Dashboard" />
          <NavItem active={currentView === 'GAMES' || ['CRASH', 'COLOR', 'KENO'].includes(currentView)} onClick={() => onNavigate('GAMES')} icon="fa-gamepad" label="Games" />
          <NavItem active={currentView === 'WALLET'} onClick={() => onNavigate('WALLET')} icon="fa-wallet" label="Wallet" />
          <NavItem active={currentView === 'LEADERBOARD'} onClick={() => onNavigate('LEADERBOARD')} icon="fa-trophy" label="Leaderboard" />
          <NavItem active={currentView === 'PROFILE'} onClick={() => onNavigate('PROFILE')} icon="fa-user" label="My Profile" />
          {currentUser?.IsAdmin && (
            <NavItem active={currentView === 'ADMIN'} onClick={() => onNavigate('ADMIN')} icon="fa-screwdriver-wrench" label="Admin Panel" />
          )}
        </nav>

        {currentUser && (
          <div className="p-4 border-t border-cyan-900/20">
            <div className="flex items-center gap-3 mb-4 p-2">
              <div className="w-10 h-10 rounded-full bg-cyan-900/50 flex items-center justify-center border border-cyan-400/30">
                <span className="text-cyan-400 font-bold">{currentUser.Username[0].toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{currentUser.Username}</p>
                <p className="text-xs text-cyan-400 font-bold">{currentUser.Balance.toFixed(2)} ETB</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="w-full py-2 text-xs text-red-400 hover:text-red-300 flex items-center justify-center gap-2 transition-colors"
            >
              <i className="fa-solid fa-sign-out-alt"></i> Logout
            </button>
          </div>
        )}
      </aside>

      {/* Top Bar (Mobile/Desktop Header) */}
      <header className="md:hidden sticky top-0 z-40 glass-panel px-4 py-3 flex items-center justify-between border-b border-cyan-900/20">
        <h1 className="text-lg font-black font-orbitron text-cyan-400 tracking-tighter">ELITE</h1>
        {currentUser ? (
          <div className="flex items-center gap-3">
             <div className="text-right">
               <p className="text-[10px] text-gray-400 uppercase leading-none">Balance</p>
               <p className="text-sm font-bold text-cyan-400">{currentUser.Balance.toFixed(2)} ETB</p>
             </div>
             <div className="w-8 h-8 rounded-full bg-cyan-900 flex items-center justify-center text-xs font-bold text-cyan-400 border border-cyan-400/30">
               {currentUser.Username[0]}
             </div>
          </div>
        ) : (
          <button onClick={() => onNavigate('LOGIN')} className="text-xs font-bold text-cyan-400 uppercase tracking-widest border border-cyan-400/50 px-3 py-1 rounded">Login</button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-cyan-900/30 px-6 py-3 flex items-center justify-between z-50">
        <MobileNavItem active={currentView === 'HOME'} onClick={() => onNavigate('HOME')} icon="fa-home" />
        <MobileNavItem active={['GAMES', 'CRASH', 'COLOR', 'KENO'].includes(currentView)} onClick={() => onNavigate('GAMES')} icon="fa-gamepad" />
        <MobileNavItem active={currentView === 'WALLET'} onClick={() => onNavigate('WALLET')} icon="fa-wallet" />
        <MobileNavItem active={currentUser?.IsAdmin ? currentView === 'ADMIN' : currentView === 'LEADERBOARD'} onClick={() => currentUser?.IsAdmin ? onNavigate('ADMIN') : onNavigate('LEADERBOARD')} icon={currentUser?.IsAdmin ? "fa-screwdriver-wrench" : "fa-trophy"} />
        <MobileNavItem active={currentView === 'PROFILE'} onClick={() => onNavigate('PROFILE')} icon="fa-user" />
      </nav>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 neon-border' 
        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
    }`}
  >
    <i className={`fa-solid ${icon} w-5`}></i>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const MobileNavItem = ({ active, onClick, icon }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-cyan-400' : 'text-gray-500'}`}
  >
    <i className={`fa-solid ${icon} text-xl`}></i>
    <div className={`w-1 h-1 rounded-full mt-1 ${active ? 'bg-cyan-400' : 'bg-transparent'}`}></div>
  </button>
);

export default Layout;
