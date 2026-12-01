import { useEffect, useRef } from 'react';
import { BikeGame } from './BikeGame.js';

// Demo jumps ("attract mode") while no bet is in play, like the old landing
// page: a second game engine on its own canvas, laid over the real one, that
// loops run-ups and crashes back to back. It has no UI callbacks, so it can
// never touch a bet, the balance or the HUD. When `active` turns off (a bet
// was placed) the canvas fades out and the engine stops drawing; when it
// turns back on, the next demo run starts shortly after.
export function useDemoRide(canvasRef, active) {
  const ctl = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.matchMedia?.('(max-width: 700px)').matches;
    let timer = null, round = 1, on = false;

    const play = () => {
      if (!on) return;
      game.pred = 60 + Math.round(Math.random() * 160);
      game.roundNum = round++;
      game.crashAt = 1.7 + Math.random() * 3.4;
      game.beginRace();
    };
    const game = new BikeGame(canvas, {
      // After each crash: let the smoke roll, fade out, reset off screen,
      // fade back in for the next run-up.
      onPhase: (p) => {
        if (p !== 'done' || !on) return;
        timer = setTimeout(() => {
          if (!on) return;
          canvas.classList.add('is-fading');
          timer = setTimeout(() => {
            if (!on) return;
            game.reset();
            canvas.classList.remove('is-fading');
            timer = setTimeout(play, 120);
          }, 360);
        }, 1100);
      },
    }, {
      animateDone: true, tallSky: true, suspended: true, dragonChance: 0.5,
      ambientFps: 60, crowdMs: narrow ? 125 : 60,
      // A modest render resolution keeps it smooth (it's a backdrop, like the old landing page)
      maxDpr: window.innerWidth >= 1400 ? 1.25 : 1.5,
    });

    ctl.current = {
      start() {
        if (on || calm) return;
        on = true;
        clearTimeout(timer);
        game.reset();
        canvas.classList.remove('is-fading');
        game.setSuspended(false);
        timer = setTimeout(play, 250);
      },
      stop() {
        on = false;
        clearTimeout(timer);
        game.reset();
        game.setSuspended(true);
      },
    };
    return () => {
      on = false;
      clearTimeout(timer);
      ctl.current = null;
      game.destroy();
    };
  }, [canvasRef]);

  useEffect(() => {
    if (active) ctl.current?.start();
    else ctl.current?.stop();
  }, [active]);
}
