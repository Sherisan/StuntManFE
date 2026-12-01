import { useEffect, useState } from 'react';
import { RTP, targetForPred, floorCents } from './logic.js';

// Simulated bets from other players for the "All bets" feed. Nothing here is
// real: the names, stakes and results are made up in the browser, a new one
// every few seconds, using the same payout maths as a real round (a pick's
// target multiplier, and a crash point that reaches x with chance 96% / x).
// The feed never touches the player's balance or the game server.

const NAMES = [
  'Thabo', 'Lerato', 'Sipho', 'Naledi', 'Mpho', 'Ayanda', 'Zola', 'Kagiso', 'Lindiwe', 'Tumi',
  'Bongani', 'Nomsa', 'Jabu', 'Refilwe', 'Kabelo', 'Palesa', 'Musa', 'Zanele', 'Tshepo', 'Karabo',
  'Pieter', 'Annika', 'Ruan', 'Chantel', 'Yusuf', 'Fatima', 'Liam', 'Megan', 'Dylan', 'Kayla',
];
const STAKES = [2, 5, 5, 10, 10, 10, 20, 20, 25, 50, 50, 100, 200, 500];
const PICKS = [30, 35, 40, 45, 50, 50, 60, 70, 80, 80, 90, 100, 120, 150, 180, 250];
const MAX_FEED = 30;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const mask = (name) => `${name.slice(0, 2)}***`;

let seq = 0;
function fakeBet(time = Date.now()) {
  const pred = pick(PICKS) + (Math.random() < 0.4 ? Math.round(Math.random() * 9) : 0);
  const target = targetForPred(pred);
  const stake = pick(STAKES);
  // Crash point with P(crash >= x) = RTP / x, like the server's Target model.
  const crash = Math.max(1, Math.floor((RTP / (1 - Math.random())) * 100) / 100);
  const won = crash >= target;
  return {
    id: `f${++seq}`, player: mask(pick(NAMES)), stake, pred, target, crash, won,
    payout: won ? floorCents(stake * target) : 0, time,
  };
}

export function useBetFeed() {
  const [feed, setFeed] = useState(() => {
    const now = Date.now();
    return Array.from({ length: 14 }, (_, i) => fakeBet(now - (i + 1) * 4200));
  });
  useEffect(() => {
    let timer;
    const tick = () => {
      setFeed((f) => [fakeBet(), ...f].slice(0, MAX_FEED));
      timer = setTimeout(tick, 1800 + Math.random() * 3200);
    };
    timer = setTimeout(tick, 2000);
    return () => clearTimeout(timer);
  }, []);
  return feed;
}
