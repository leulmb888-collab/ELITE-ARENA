
import React, { useState, useEffect, useCallback } from 'react';
import { User, Transaction } from '../types';
import { apiService } from '../services/apiService';

interface AdminPanelProps {
  user: User;
  onAction: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ user, onAction }) => {
  const [activeTab, setActiveTab] = useState<'TRANSACTIONS' | 'USERS'>('TRANSACTIONS');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [adjustingUser, setAdjustingUser] = useState<{ id: string, name: string } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<string>('0');

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [txs, usrs] = await Promise.all([
      apiService.getAllTransactions(),
      apiService.getAllUsers()
    ]);
    setTransactions(txs);
    setUsers(usrs);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (user.IsAdmin) {
      fetchData();
    }
  }, [user, fetchData]);

  const handleProcess = async (txId: string, status: 'APPROVED' | 'REJECTED') => {
    apiService.processTransaction(txId, status);
    fetchData();
    onAction();
  };

  const handleVerify = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await apiService.verifyUser(userId, nextStatus);
    fetchData();
    onAction();
  };

  const handleAdjustBalance = async () => {
    if (!adjustingUser) return;
    const amount = parseFloat(adjustAmount);
    if (isNaN(amount)) return;
    
    await apiService.adjustBalance(adjustingUser.id, amount);
    setAdjustingUser(null);
    setAdjustAmount('0');
    fetchData();
    onAction();
  };

  if (!user.IsAdmin) {
    return <div className="p-8 text-center text-red-500 font-orbitron">ACCESS DENIED - AUTHORIZED PERSONNEL ONLY</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
      {/* Screenshot Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedScreenshot(null)}>
          <div className="relative glass-panel p-2 rounded-xl max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <img src={selectedScreenshot} alt="Payment Receipt" className="w-full h-auto rounded-lg shadow-2xl" />
            <button 
              onClick={() => setSelectedScreenshot(null)}
              className="absolute -top-10 right-0 text-white font-bold flex items-center gap-2 hover:text-cyan-400 font-orbitron text-xs"
            >
              CLOSE <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      )}

      {/* Balance Adjustment Modal */}
      {adjustingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel p-8 rounded-2xl border border-cyan-500/30 max-w-sm w-full">
            <h3 className="text-lg font-black font-orbitron text-cyan-400 mb-2 uppercase">Adjust Balance</h3>
            <p className="text-xs text-gray-400 mb-6">User: <span className="text-white font-bold">{adjustingUser.name}</span></p>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-500 uppercase font-black block mb-2">Amount to Add/Subtract</label>
                <input 
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 focus:border-cyan-500 outline-none"
                  placeholder="e.g. 500 or -500"
                />
                <p className="text-[10px] text-gray-500 mt-2 italic">Use negative sign to subtract funds (Bonus Correction).</p>
              </div>
              
              <div className="flex gap-2 pt-4">
                <button 
                  onClick={handleAdjustBalance}
                  className="flex-1 py-3 bg-cyan-500 text-black font-black font-orbitron text-xs rounded-lg hover:bg-cyan-400"
                >
                  APPLY
                </button>
                <button 
                  onClick={() => setAdjustingUser(null)}
                  className="px-4 py-3 bg-white/5 text-gray-400 font-bold rounded-lg hover:bg-white/10"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
            ADMIN TERMINAL
          </h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Full System Control Active</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('TRANSACTIONS')}
            className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'TRANSACTIONS' ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            Transactions
          </button>
          <button 
            onClick={() => setActiveTab('USERS')}
            className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'USERS' ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            Users
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {isLoading ? (
          <div className="p-20 text-center animate-pulse text-orange-400 font-orbitron">SYNCING DATA...</div>
        ) : activeTab === 'TRANSACTIONS' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-white/5 uppercase text-[10px] font-black tracking-widest bg-white/5">
                  <th className="py-4 px-4">ID</th>
                  <th className="py-4 px-4">User</th>
                  <th className="py-4 px-4">Type</th>
                  <th className="py-4 px-4">Amount</th>
                  <th className="py-4 px-4">Ref / Evidence</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.ID} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4 font-mono text-[10px] text-gray-500">{tx.ID}</td>
                    <td className="py-4 px-4 font-bold">{tx.Username}</td>
                    <td className={`py-4 px-4 font-bold text-xs ${tx.Type === 'DEPOSIT' ? 'text-green-400' : 'text-blue-400'}`}>{tx.Type}</td>
                    <td className="py-4 px-4 font-black">{tx.Amount.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-1">
                        <p className="text-[10px] text-orange-400 font-mono">{tx.ReferenceID || 'No ID'}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">{tx.Gateway}</p>
                        {tx.Screenshot && (
                          <button 
                            onClick={() => setSelectedScreenshot(tx.Screenshot!)}
                            className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                          >
                            <i className="fa-solid fa-image"></i> VIEW RECEIPT
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                        tx.Status === 'APPROVED' ? 'bg-green-500/10 text-green-400' :
                        tx.Status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {tx.Status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {tx.Status === 'PENDING' && (
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleProcess(tx.ID, 'APPROVED')}
                            className="w-8 h-8 rounded bg-green-500 text-black flex items-center justify-center hover:bg-green-400 transition-colors"
                            title="Approve"
                          >
                            <i className="fa-solid fa-check"></i>
                          </button>
                          <button 
                            onClick={() => handleProcess(tx.ID, 'REJECTED')}
                            className="w-8 h-8 rounded bg-red-500 text-white flex items-center justify-center hover:bg-red-400 transition-colors"
                            title="Reject"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {transactions.length === 0 && <div className="p-12 text-center text-gray-500 italic">No transaction records found</div>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-white/5 uppercase text-[10px] font-black tracking-widest bg-white/5">
                  <th className="py-4 px-4">ID</th>
                  <th className="py-4 px-4">Username</th>
                  <th className="py-4 px-4">Phone</th>
                  <th className="py-4 px-4">Balance</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Joined</th>
                  <th className="py-4 px-4 text-center">Controls</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.ID} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${u.AccountStatus === 'INACTIVE' ? 'bg-yellow-500/5' : ''}`}>
                    <td className="py-4 px-4 font-mono text-[10px] text-gray-500">{u.ID}</td>
                    <td className="py-4 px-4">
                       <p className="font-bold">{u.Username}</p>
                       {u.AccountStatus === 'INACTIVE' && <span className="text-[8px] bg-yellow-500 text-black px-1 rounded animate-pulse font-black uppercase">Unverified</span>}
                    </td>
                    <td className="py-4 px-4 text-xs font-mono">{u.Phone}</td>
                    <td className="py-4 px-4 font-black text-cyan-400">{u.Balance.toFixed(2)}</td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                        u.AccountStatus === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {u.AccountStatus}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[10px] text-gray-500">{new Date(u.CreatedAt).toLocaleDateString()}</td>
                    <td className="py-4 px-4">
                       <div className="flex gap-2 justify-center">
                         {!u.IsAdmin && (
                            <>
                              <button 
                                onClick={() => handleVerify(u.ID, u.AccountStatus)}
                                className={`px-2 py-1 rounded text-[10px] font-black uppercase transition-all ${
                                  u.AccountStatus === 'ACTIVE' 
                                    ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' 
                                    : 'bg-green-500 text-black shadow-lg shadow-green-500/20'
                                }`}
                              >
                                {u.AccountStatus === 'ACTIVE' ? 'Ban' : 'Verify'}
                              </button>
                              <button 
                                onClick={() => setAdjustingUser({ id: u.ID, name: u.Username })}
                                className="px-2 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded text-[10px] font-black uppercase hover:bg-cyan-500 hover:text-black"
                              >
                                Edit Bal
                              </button>
                            </>
                         )}
                         {u.IsAdmin && <span className="text-[10px] text-orange-400 font-bold uppercase tracking-widest">Master Admin</span>}
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
