import { useState } from 'react';
import { PAYOUT_TIERS, fmtMult, winChance } from '../game/logic.js';

const money = (v) => `R${v.toFixed(2)}`;
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function SessionCard({ streak, stats }) {
  const net = stats.returned - stats.wagered;
  const winRate = stats.bets ? Math.round((stats.wins / stats.bets) * 100) : 0;
  const streakText = streak.current > 0
    ? `${streak.current} ${streak.type === 'win' ? 'win' : 'loss'} streak`
    : 'No rounds yet';
  return (
    <section className="info-card session-card">
      <div className="info-title-row">
        <span className="info-title">Session</span>
        <span className={'session-badge' + (streak.type ? ` is-${streak.type}` : '')}>{streakText}</span>
      </div>
      <div className="session-net">
        <span>Net result</span>
        <b className={net > 0 ? 'pos' : net < 0 ? 'neg' : ''}>{net >= 0 ? '+' : '−'}{money(Math.abs(net))}</b>
      </div>
      <div className="session-mini">
        <div><span>Rounds</span><b>{stats.rounds}</b></div>
        <div><span>Win rate</span><b>{winRate}%</b></div>
        <div><span>Best run</span><b>{streak.best}</b></div>
      </div>
      <div className="session-bar" aria-hidden="true"><i style={{ width: `${winRate}%` }} /></div>
    </section>
  );
}

// Bet history: everyone's bets (a simulated feed of other players, plus the
// player's own, marked "You") and the player's own bets on their own.
export function BetsPanel({ history, feed }) {
  const [tab, setTab] = useState('all');
  const mine = history.map((h, i) => ({
    id: `m${h.time}-${i}`, player: 'You', mine: true, stake: h.bet, pred: h.pred, target: h.mult,
    crash: h.crash, won: h.won, payout: h.payout, time: h.time,
  }));
  const rows = tab === 'all'
    ? [...mine, ...feed].sort((a, b) => b.time - a.time).slice(0, 30)
    : mine;
  return (
    <section className="info-card bets-card">
      <div className="info-title-row">
        <span className="info-title">Bets</span>
        <div className="bets-tabs" role="tablist" aria-label="Bet history">
          <button type="button" role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All bets</button>
          <button type="button" role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>My bets</button>
        </div>
      </div>
      <div className="bets-head" aria-hidden="true">
        <span>{tab === 'all' ? 'Player' : 'Time'}</span><span>Bet</span><span>Pick</span><span>Win</span>
      </div>
      <div className="bets-list">
        {rows.length === 0 && <div className="info-empty bets-empty">Your bets will show up here.</div>}
        {rows.map((r) => (
          <div key={r.id} className={'bets-row' + (r.won ? ' is-win' : ' is-loss') + (r.mine ? ' is-mine' : '')}>
            <span className="bets-who">{tab === 'all' ? r.player : clock(r.time)}</span>
            <span className="bets-stake">{money(r.stake)}</span>
            <span className="bets-pick" title={`Crashed at ${fmtMult(r.crash ?? 0)}`}>{fmtMult(r.target)}</span>
            <span className="bets-win">{r.won ? money(r.payout) : '—'}</span>
          </div>
        ))}
      </div>
      {tab === 'all' && <div className="bets-note">Other players' bets are simulated.</div>}
    </section>
  );
}

export function PayoutRules({ onInfo }) {
  return (
    <section className="info-card">
      <div className="info-title-row">
        <span className="info-title">Payout rules</span>
        <button type="button" className="info-btn" aria-label="How Bike It works" onClick={onInfo}>?</button>
      </div>
      <div className="pay-table">
        <div className="pay-row pay-headrow" aria-hidden="true"><span>Land at</span><span>Chance</span><span>Pays</span></div>
        {PAYOUT_TIERS.map((t) => (
          <div key={t.key} className={`pay-row t-${t.key}`}>
            <span className="pay-dist">{t.dist}m+</span>
            <span className="pay-chance">{Math.round(winChance(t.mult) * 100)}%</span>
            <span className="pay-mult">{fmtMult(t.mult)}</span>
          </div>
        ))}
      </div>
      <p className="pay-foot">Crash before your pick and the bet is lost.</p>
    </section>
  );
}
