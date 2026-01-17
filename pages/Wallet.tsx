
import React, { useState, useEffect } from 'react';
import { User, Transaction } from '../types';
import { apiService } from '../services/apiService';
import { GATEWAYS, CONFIG } from '../constants';

interface WalletProps {
  user: User;
}

const Wallet: React.FC<WalletProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'DEPOSIT' | 'WITHDRAW' | 'HISTORY'>('DEPOSIT');
  const [amount, setAmount] = useState<number>(100);
  const [gateway, setGateway] = useState<string>(GATEWAYS[0].id);
  const [reference, setReference] = useState<string>('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [user]);

  const loadHistory = async () => {
    const data = await apiService.getTransactions(user.ID);
    setHistory(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        setStatusMsg({ type: 'error', text: 'Please upload a valid image (JPG, JPEG, or PNG)' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setStatusMsg(null);
    setIsSubmitting(true);

    const res = await apiService.submitDeposit({
      userId: user.ID,
      username: user.Username,
      amount,
      gateway,
      referenceId: reference,
      screenshot: screenshot || undefined
    });
    
    setIsSubmitting(false);
    
    if (res.success) {
      setStatusMsg({ type: 'success', text: res.message });
      setReference('');
      setScreenshot(null);
      loadHistory();
    } else {
      setStatusMsg({ type: 'error', text: res.message });
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setStatusMsg(null);
    setIsSubmitting(true);
    
    const res = await apiService.submitWithdrawal({
      amount,
      gateway
    });
    
    setIsSubmitting(false);

    if (res.success) {
      setStatusMsg({ type: 'success', text: res.message });
      loadHistory();
    } else {
      setStatusMsg({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black font-orbitron">WALLET</h2>
        <div className="px-4 py-2 glass-panel rounded-lg border border-cyan-500/30">
          <span className="text-[10px] text-gray-500 uppercase block leading-none">Your Balance</span>
          <span className="text-xl font-black text-cyan-400">{user.Balance.toFixed(2)} ETB</span>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        <div className="flex border-b border-white/5">
          {(['DEPOSIT', 'WITHDRAW', 'HISTORY'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setStatusMsg(null); }}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all ${
                activeTab === tab ? 'text-cyan-400 bg-cyan-500/5' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8">
          {statusMsg && (
            <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${statusMsg.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              {statusMsg.text}
            </div>
          )}

          {activeTab === 'DEPOSIT' && (
            <form onSubmit={handleDeposit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Amount (ETB)</label>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500"
                    placeholder="Min 100 ETB"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Payment Method</label>
                  <select 
                    value={gateway}
                    onChange={(e) => setGateway(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500"
                  >
                    {GATEWAYS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="bg-cyan-500/5 p-4 rounded-xl border border-cyan-500/10">
                <h4 className="text-xs font-bold text-cyan-400 uppercase mb-2">Manual Payment Info</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Transfer to our <strong>{GATEWAYS.find(g => g.id === gateway)?.name}</strong> account. 
                  Provide the Transaction ID or upload a clear screenshot of the successful transfer.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Transaction ID / Reference</label>
                  <input 
                    type="text" 
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500"
                    placeholder="Reference Number"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Upload Screenshot (JPG/JPEG)</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept=".jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`w-full bg-[#0b0e14] border-2 border-dashed ${screenshot ? 'border-cyan-500' : 'border-white/10 group-hover:border-cyan-500/50'} rounded-xl px-4 py-3 flex items-center justify-center gap-3 transition-colors`}>
                      <i className={`fa-solid ${screenshot ? 'fa-check text-cyan-500' : 'fa-cloud-arrow-up text-gray-600'}`}></i>
                      <span className="text-xs text-gray-500">{screenshot ? 'Screenshot Attached' : 'Select Payment Screenshot'}</span>
                    </div>
                  </div>
                  {screenshot && (
                    <div className="mt-2 relative inline-block">
                      <img src={screenshot} alt="Preview" className="h-20 w-auto rounded border border-white/10" />
                      <button 
                        type="button" 
                        onClick={() => setScreenshot(null)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center shadow-lg"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-cyan-500 text-black font-black py-4 rounded-xl font-orbitron hover:bg-cyan-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'PROCESSING...' : 'SUBMIT DEPOSIT'}
              </button>
            </form>
          )}

          {activeTab === 'WITHDRAW' && (
            <form onSubmit={handleWithdraw} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Withdrawal Amount (ETB)</label>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500"
                    placeholder="Min 100 ETB"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Destination Method</label>
                  <select 
                    value={gateway}
                    onChange={(e) => setGateway(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500"
                  >
                    {GATEWAYS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl">
                 <p className="text-xs text-yellow-500 leading-relaxed italic">
                   Note: Withdrawals are processed within 30 minutes. Ensure your profile information (Phone) is up to date for transfer verification.
                 </p>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-white text-black font-black py-4 rounded-xl font-orbitron hover:bg-gray-200 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'PROCESSING...' : 'REQUEST WITHDRAWAL'}
              </button>
            </form>
          )}

          {activeTab === 'HISTORY' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-white/5 uppercase text-[10px] font-black tracking-widest">
                    <th className="py-4 px-2">ID</th>
                    <th className="py-4 px-2">Type</th>
                    <th className="py-4 px-2">Amount</th>
                    <th className="py-4 px-2">Status</th>
                    <th className="py-4 px-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(tx => (
                    <tr key={tx.ID} className="border-b border-white/5 last:border-0">
                      <td className="py-4 px-2 font-mono text-[10px] text-gray-500">{tx.ID}</td>
                      <td className={`py-4 px-2 font-bold ${tx.Type === 'DEPOSIT' ? 'text-green-400' : 'text-blue-400'}`}>{tx.Type}</td>
                      <td className="py-4 px-2 font-bold">{tx.Amount.toFixed(2)} ETB</td>
                      <td className="py-4 px-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-black ${
                          tx.Status === 'APPROVED' ? 'bg-green-500/10 text-green-400' :
                          tx.Status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {tx.Status}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-[10px] text-gray-500">{new Date(tx.CreatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {history.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-500 italic">No transactions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallet;
