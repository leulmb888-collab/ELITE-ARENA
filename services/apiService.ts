
import { User, Transaction, Bet, UserStats, GameState } from '../types';
import { CONFIG } from '../constants';
import { GoogleGenAI } from "@google/genai";

/**
 * MOCK API SERVICE
 * This service persists data to LocalStorage to mimic the Google Sheets backend.
 */

const STORAGE_KEYS = {
  USERS: 'elite_users',
  TRANSACTIONS: 'elite_transactions',
  BETS: 'elite_bets',
  LOGGED_IN: 'elite_current_user'
};

const getStorage = <T,>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const setStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Seed Admin Credentials
const seedAdmin = () => {
  const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
  if (!users.find(u => u.Username === 'admin')) {
    users.push({
      ID: "ADMIN-001",
      Username: "admin",
      Phone: "0938330667",
      Email: "leulmb888@gmail.com",
      Balance: 1000000,
      IsAdmin: true,
      Password: "admin",
      AccountStatus: "ACTIVE",
      CreatedAt: new Date().toISOString()
    });
    setStorage(STORAGE_KEYS.USERS, users);
  }
};
seedAdmin();

export const apiService = {
  // --- AI ASSISTANT ---
  getAIResponse: async (prompt: string, userContext?: any) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const contextStr = userContext ? `User Context: ${JSON.stringify(userContext)}` : '';
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are the Elite Gaming Arena Concierge. 
        We are an Ethiopian gaming platform using ETB (Ethiopian Birr). 
        Games: Crash, Color Wheel, Keno.
        Rules: Min bet 10 ETB, Min deposit 100 ETB.
        SECURITY: New players must be manually verified by an administrator before they can play. 
        BONUSES: Bonuses are strictly NOT allowed for regular players. Only administrators can issue balance corrections.
        If a user asks about verification, tell them an admin will check their profile shortly.
        Be professional, high-end, and helpful. 
        ${contextStr}
        User says: ${prompt}`,
      });
      return response.text;
    } catch (error) {
      console.error("AI Error:", error);
      return "I'm sorry, I'm having trouble connecting to the arena mainframe. Please try again later.";
    }
  },

  // --- AUTH ---
  login: async (data: any): Promise<{ success: boolean; user?: User; message?: string }> => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.Username === data.username);
    
    if (!user) return { success: false, message: "User not found" };
    if (user.Password !== data.password) return { success: false, message: "Invalid password" };
    
    const userResponse: User = { ...user };
    delete (userResponse as any).Password;
    
    setStorage(STORAGE_KEYS.LOGGED_IN, userResponse);
    return { success: true, user: userResponse };
  },

  register: async (data: any): Promise<{ success: boolean; user?: User; message?: string }> => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    
    if (users.find(u => u.Username === data.username)) {
      return { success: false, message: "Username already exists" };
    }
    
    const newUser = {
      ID: "USER-" + Math.random().toString(36).substr(2, 8).toUpperCase(),
      Username: data.username,
      Phone: data.phone,
      Email: data.email || "",
      Balance: 0,
      IsAdmin: false,
      Password: data.password,
      AccountStatus: "INACTIVE",
      CreatedAt: new Date().toISOString()
    };
    
    users.push(newUser);
    setStorage(STORAGE_KEYS.USERS, users);
    
    const userResponse = { ...newUser };
    delete (userResponse as any).Password;
    
    return { success: true, user: userResponse as User, message: "Registration successful. Please wait for admin verification." };
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.LOGGED_IN);
  },

  getCurrentUser: (): User | null => {
    return getStorage<User | null>(STORAGE_KEYS.LOGGED_IN, null);
  },

  // --- WALLET ---
  submitDeposit: async (data: any): Promise<{ success: boolean; message: string }> => {
    if (data.amount < CONFIG.MIN_DEPOSIT) {
      return { success: false, message: `Minimum deposit: ${CONFIG.MIN_DEPOSIT} ETB` };
    }

    const transactions = getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    const newTransaction: Transaction = {
      ID: "DEP-" + Math.random().toString(36).substr(2, 8).toUpperCase(),
      UserID: data.userId,
      Username: data.username,
      Amount: data.amount,
      Gateway: data.gateway,
      Type: 'DEPOSIT',
      Status: 'PENDING',
      CreatedAt: new Date().toISOString(),
      ReferenceID: data.referenceId,
      Screenshot: data.screenshot,
      Notes: data.notes
    };

    transactions.push(newTransaction);
    setStorage(STORAGE_KEYS.TRANSACTIONS, transactions);

    return { success: true, message: "Deposit submitted for approval" };
  },

  submitWithdrawal: async (data: any): Promise<{ success: boolean; message: string }> => {
    if (data.amount < CONFIG.MIN_WITHDRAWAL) {
      return { success: false, message: `Minimum withdrawal: ${CONFIG.MIN_WITHDRAWAL} ETB` };
    }

    const user = apiService.getCurrentUser();
    if (!user || user.Balance < data.amount) {
      return { success: false, message: "Insufficient balance" };
    }

    apiService.updateBalance(user.ID, -data.amount);

    const transactions = getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    const newTransaction: Transaction = {
      ID: "WITH-" + Math.random().toString(36).substr(2, 8).toUpperCase(),
      UserID: user.ID,
      Username: user.Username,
      Amount: data.amount,
      Gateway: data.gateway,
      Type: 'WITHDRAWAL',
      Status: 'PENDING',
      CreatedAt: new Date().toISOString(),
      Notes: data.notes
    };

    transactions.push(newTransaction);
    setStorage(STORAGE_KEYS.TRANSACTIONS, transactions);

    return { success: true, message: "Withdrawal request submitted" };
  },

  processTransaction: (id: string, status: 'APPROVED' | 'REJECTED') => {
    const transactions = getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    const txIndex = transactions.findIndex(t => t.ID === id);
    if (txIndex === -1) return;

    const tx = transactions[txIndex];
    if (tx.Status !== 'PENDING') return;

    tx.Status = status;
    
    if (status === 'APPROVED' && tx.Type === 'DEPOSIT') {
      apiService.updateBalance(tx.UserID, tx.Amount);
    } else if (status === 'REJECTED' && tx.Type === 'WITHDRAWAL') {
      apiService.updateBalance(tx.UserID, tx.Amount);
    }

    setStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  },

  updateBalance: (userId: string, amount: number) => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    const userIndex = users.findIndex(u => u.ID === userId);
    if (userIndex === -1) return;

    users[userIndex].Balance += amount;
    setStorage(STORAGE_KEYS.USERS, users);

    const currentUser = apiService.getCurrentUser();
    if (currentUser && currentUser.ID === userId) {
      const updated = { ...currentUser, Balance: users[userIndex].Balance };
      setStorage(STORAGE_KEYS.LOGGED_IN, updated);
    }
  },

  // --- ADMIN METHODS ---
  getAllTransactions: async (): Promise<Transaction[]> => {
    return getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []).reverse();
  },

  getAllUsers: async (): Promise<User[]> => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    return users.map(u => {
      const ur = { ...u };
      delete ur.Password;
      return ur as User;
    });
  },

  verifyUser: async (userId: string, status: 'ACTIVE' | 'INACTIVE'): Promise<void> => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    const userIndex = users.findIndex(u => u.ID === userId);
    if (userIndex === -1) return;

    users[userIndex].AccountStatus = status;
    setStorage(STORAGE_KEYS.USERS, users);

    const currentUser = apiService.getCurrentUser();
    if (currentUser && currentUser.ID === userId) {
      const updated = { ...currentUser, AccountStatus: status };
      setStorage(STORAGE_KEYS.LOGGED_IN, updated);
    }
  },

  adjustBalance: async (userId: string, amount: number): Promise<void> => {
    apiService.updateBalance(userId, amount);
  },

  // --- GAMES ---
  submitBet: async (data: { amount: number; game: string; roundId?: string }): Promise<{ success: boolean; message?: string; betId?: string }> => {
    const user = apiService.getCurrentUser();
    if (!user || user.AccountStatus !== "ACTIVE") {
      return { success: false, message: "Your account is currently PENDING verification by an administrator." };
    }

    if (data.amount < CONFIG.MIN_BET) return { success: false, message: `Min bet: ${CONFIG.MIN_BET} ETB` };
    if (user.Balance < data.amount) return { success: false, message: "Insufficient balance" };

    apiService.updateBalance(user.ID, -data.amount);

    const bets = getStorage<Bet[]>(STORAGE_KEYS.BETS, []);
    const betId = "BET-" + Math.random().toString(36).substr(2, 8).toUpperCase();
    
    const newBet: Bet = {
      ID: betId,
      UserID: user.ID,
      Username: user.Username,
      Game: data.game,
      Amount: data.amount,
      Status: 'PENDING',
      Payout: 0,
      CreatedAt: new Date().toISOString(),
      RoundID: data.roundId,
      Multiplier: 1.0
    };

    bets.push(newBet);
    setStorage(STORAGE_KEYS.BETS, bets);

    return { success: true, betId };
  },

  cashOut: async (data: { betId: string; multiplier: number }): Promise<{ success: boolean; payout: number }> => {
    const bets = getStorage<Bet[]>(STORAGE_KEYS.BETS, []);
    const betIndex = bets.findIndex(b => b.ID === data.betId);
    if (betIndex === -1) return { success: false, payout: 0 };

    const bet = bets[betIndex];
    if (bet.Status !== 'PENDING') return { success: false, payout: 0 };

    const payout = bet.Amount * data.multiplier;
    bet.Status = 'WON';
    bet.Payout = payout;
    bet.Multiplier = data.multiplier;

    setStorage(STORAGE_KEYS.BETS, bets);
    apiService.updateBalance(bet.UserID, payout);

    return { success: true, payout };
  },

  resolveBet: async (betId: string, status: 'WON' | 'LOST', multiplier: number = 0): Promise<void> => {
     const bets = getStorage<Bet[]>(STORAGE_KEYS.BETS, []);
     const betIndex = bets.findIndex(b => b.ID === betId);
     if (betIndex === -1) return;

     const bet = bets[betIndex];
     if (bet.Status !== 'PENDING') return;

     bet.Status = status;
     if (status === 'WON') {
        const payout = bet.Amount * multiplier;
        bet.Payout = payout;
        bet.Multiplier = multiplier;
        apiService.updateBalance(bet.UserID, payout);
     } else {
        bet.Payout = 0;
        bet.Multiplier = 0;
     }

     setStorage(STORAGE_KEYS.BETS, bets);
  },

  // --- DATA ---
  getTransactions: async (userId: string): Promise<Transaction[]> => {
    const txs = getStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    return txs.filter(t => t.UserID === userId).reverse();
  },

  getBets: async (userId: string): Promise<Bet[]> => {
    const bets = getStorage<Bet[]>(STORAGE_KEYS.BETS, []);
    return bets.filter(b => b.UserID === userId).reverse();
  },

  getLeaderboard: async (): Promise<User[]> => {
    const users = getStorage<any[]>(STORAGE_KEYS.USERS, []);
    return users
      .filter(u => !u.IsAdmin)
      .sort((a, b) => b.Balance - a.Balance)
      .slice(0, 10);
  },

  getUserStats: async (userId: string): Promise<UserStats> => {
    const bets = getStorage<Bet[]>(STORAGE_KEYS.BETS, []);
    const userBets = bets.filter(b => b.UserID === userId);
    
    const totalBets = userBets.length;
    let totalWagered = 0;
    let totalWon = 0;

    userBets.forEach(bet => {
      totalWagered += bet.Amount;
      totalWon += bet.Payout;
    });

    const profitLoss = totalWon - totalWagered;
    const winRate = totalBets > 0 ? (userBets.filter(b => b.Status === 'WON').length / totalBets * 100) : 0;

    return {
      totalBets,
      totalWagered,
      totalWon,
      profitLoss,
      winRate
    };
  }
};
