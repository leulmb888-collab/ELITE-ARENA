
import React, { useState, useEffect, useCallback } from 'react';
import { User } from './types';
import { apiService } from './services/apiService';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Wallet from './pages/Wallet';
import GamesPage from './pages/GamesPage';
import CrashGame from './components/Games/CrashGame';
import ColorGame from './components/Games/ColorGame';
import KenoGame from './components/Games/KenoGame';
import Leaderboard from './components/Leaderboard/Leaderboard';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import SupportChat from './components/SupportChat';

type View = 'HOME' | 'LOGIN' | 'REGISTER' | 'WALLET' | 'GAMES' | 'CRASH' | 'COLOR' | 'KENO' | 'LEADERBOARD' | 'PROFILE' | 'ADMIN';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('HOME');
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(() => {
    const user = apiService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    refreshUser();
    setIsLoading(false);
  }, [refreshUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentView('HOME');
  };

  const handleLogout = () => {
    apiService.logout();
    setCurrentUser(null);
    setCurrentView('HOME');
  };

  const navigate = (view: View) => {
    if (!currentUser && !['HOME', 'LOGIN', 'REGISTER'].includes(view)) {
      setCurrentView('LOGIN');
    } else {
      setCurrentView(view);
    }
    window.scrollTo(0, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex items-center justify-center">
        <div className="text-cyan-400 animate-pulse text-2xl font-orbitron">ELITE ARENA...</div>
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'HOME': return <Home onNavigate={navigate} user={currentUser} />;
      case 'LOGIN': return <Login onLogin={handleLogin} onSwitch={() => setCurrentView('REGISTER')} />;
      case 'REGISTER': return <Register onRegister={handleLogin} onSwitch={() => setCurrentView('LOGIN')} />;
      case 'WALLET': return <Wallet user={currentUser!} />;
      case 'GAMES': return <GamesPage onNavigate={navigate} />;
      case 'CRASH': return <CrashGame user={currentUser!} onUpdateUser={refreshUser} />;
      case 'COLOR': return <ColorGame user={currentUser!} onUpdateUser={refreshUser} />;
      case 'KENO': return <KenoGame user={currentUser!} onUpdateUser={refreshUser} />;
      case 'LEADERBOARD': return <Leaderboard />;
      case 'PROFILE': return <Profile user={currentUser!} onLogout={handleLogout} />;
      case 'ADMIN': return <AdminPanel user={currentUser!} onAction={refreshUser} />;
      default: return <Home onNavigate={navigate} user={currentUser} />;
    }
  };

  return (
    <Layout 
      currentUser={currentUser} 
      currentView={currentView} 
      onNavigate={navigate} 
      onLogout={handleLogout}
    >
      {renderView()}
      <SupportChat user={currentUser} />
    </Layout>
  );
};

export default App;
