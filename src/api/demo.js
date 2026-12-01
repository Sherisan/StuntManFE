// Demo mode: play money in the browser, for anyone who opens Bike It without
// a lobby session (no ?token=). It has the same shape as api/engine.js, so the
// game plays exactly the same, but nothing reaches the game server or a real
// wallet: the balance lives in memory and resets to DEMO_BALANCE on refresh.
//
// Each round's crash point uses the same rule as the server's Target model:
// the chance a crash point reaches x is 96% / x, capped at the game's max.

import { RTP, DEFAULT_MAX_MULT } from '../game/logic.js';

export const DEMO_BALANCE = 10000;

let balance = DEMO_BALANCE;
let nonce = 0;

function uniform() {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53; // 53 random bits in [0, 1)
}

function drawCrash() {
  const x = Math.floor((RTP / (1 - uniform())) * 100) / 100;
  return Math.min(DEFAULT_MAX_MULT, Math.max(1, x));
}

export const connect = async () => ({
  gameId: 'bike-it', name: 'Bike It', minBet: 1, maxBet: 10000, maxWin: 500000,
  rtp: RTP, maxTarget: DEFAULT_MAX_MULT, demo: true,
});

export const getBalance = async () => ({ balance });

export async function play(stake, target) {
  stake = Number(stake);
  if (!(stake >= 1)) throw new Error('The minimum bet is R1.');
  if (stake > balance) throw new Error('Not enough demo balance. Refresh the page to reset it.');
  const crashPoint = drawCrash();
  const win = crashPoint >= target ? Math.floor(stake * target * 100 + 1e-6) / 100 : 0;
  balance = Math.round((balance - stake + win) * 100) / 100;
  nonce += 1;
  return { roundId: `demo-${nonce}`, stake, win, multiplier: win ? target : 0, crashPoint, balance, proof: null, winPending: false };
}
