
export interface User {
  ID: string;
  Username: string;
  Phone: string;
  Email: string;
  Balance: number;
  IsAdmin: boolean;
  AccountStatus: 'ACTIVE' | 'INACTIVE';
  CreatedAt: string;
}

export interface Transaction {
  ID: string;
  UserID: string;
  Username: string;
  Amount: number;
  Gateway: string;
  Type: 'DEPOSIT' | 'WITHDRAWAL';
  Status: 'PENDING' | 'APPROVED' | 'REJECTED';
  CreatedAt: string;
  Screenshot?: string;
  ReferenceID?: string;
  Notes?: string;
}

export interface Bet {
  ID: string;
  UserID: string;
  Username: string;
  Game: string;
  Amount: number;
  Status: 'PENDING' | 'WON' | 'LOST';
  Payout: number;
  CreatedAt: string;
  RoundID?: string;
  Multiplier: number;
}

export interface UserStats {
  totalBets: number;
  totalWagered: number;
  totalWon: number;
  profitLoss: number;
  winRate: number;
}

export interface GameState {
  crashAt?: number;
  currentMultiplier?: number;
  status?: 'IDLE' | 'RUNNING' | 'CRASHED';
  winningColor?: string;
  multiplier?: number;
  drawnNumbers?: number[];
}
