
import React from 'react';

export const CONFIG = {
  MIN_DEPOSIT: 100,
  MIN_WITHDRAWAL: 100,
  MIN_BET: 10,
  MAX_BET: 100000,
  HOUSE_EDGE: 0.05,
  CURRENCY: 'ETB'
};

export const GAMES = [
  {
    id: 'crash',
    name: 'Crash',
    description: 'Predict when the rocket will crash to win big!',
    icon: <i className="fa-solid fa-rocket text-3xl"></i>,
    color: 'from-cyan-500 to-blue-600',
    path: '/games/crash'
  },
  {
    id: 'color',
    name: 'Color Wheel',
    description: 'Bet on colors and multiply your stakes!',
    icon: <i className="fa-solid fa-circle-notch text-3xl"></i>,
    color: 'from-purple-500 to-pink-600',
    path: '/games/color'
  },
  {
    id: 'keno',
    name: 'Keno',
    description: 'The classic lottery-style game with huge payouts.',
    icon: <i className="fa-solid fa-table-cells text-3xl"></i>,
    color: 'from-orange-500 to-red-600',
    path: '/games/keno'
  }
];

export const GATEWAYS = [
  { id: 'cbe_birr', name: 'CBE Birr', color: 'bg-purple-700' },
  { id: 'telebirr', name: 'Telebirr', color: 'bg-blue-600' },
  { id: 'mpesa', name: 'M-Pesa', color: 'bg-red-600' },
  { id: 'chapa', name: 'Chapa', color: 'bg-green-600' }
];
