import { useCallback, useEffect, useRef, useState } from 'react';
import { ValleyHud } from './components/ValleyHud';
import { PauseScreen, StartScreen, SummaryScreen } from './components/ValleyScreens';
import { solsticeAudio } from './game/solsticeAudio';
import { renderValley } from './game/valleyRenderer';
import {
  buildHudState,
  createValleyWorld,
  resizeValleyWorld,
  startNewFlight,
  stepValleyWorld,
} from './game/valleySimulation';
import type { ControlInput, ValleyHudState, ValleyWorld } from './game/worldTypes';

export default function App() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<ValleyWorld | null>(null);
  const inputRef = useRef<ControlInput>({
    left: false,
    right: false,
    up: false,
    down: false,
    pointerDown: false,
    pointerX: 0,
    pointerY: 0,
    isTouch: false,
  });

  const [hud, setHud] = useState<ValleyHudState>(() => {
    const initial = createValleyWorld(window.innerWidth || 1280, window.innerHeight || 720);
    return buildHudState(initial);
  });

  const pushHud = useCallback(() => {
    if (!worldRef.current) return;
    setHud(buildHudState(worldRef.current));
  }, []);

  const handleStart = useCallback(() => {
    solsticeAudio.unlock();
    solsticeAudio.playTap();
    if (!worldRef.current) return;
    inputRef.current.pointerDown = false;
    startNewFlight(worldRef.current);
    pushHud();
  }, [pushHud]);

  const handleTogglePause = useCallback(() => {
    const w = worldRef.current;
    if (!w) return;
    if (w.phase === 'ACTIVE') {
      w.phase = 'PAUSED';
      inputRef.current.pointerDown = false;
      solsticeAudio.playTap();
      pushHud();
    } else if (w.phase === 'PAUSED') {
      w.phase = 'ACTIVE';
      solsticeAudio.unlock();
      solsticeAudio.playTap();
      pushHud();
    }
  }, [pushHud]);

  const handleToTitle = useCallback(() => {
    const w = worldRef.current;
    if (!w) return;
    w.phase = 'TITLE';
    w.gates = [];
    w.sparks = [];
    w.streams = [];
    w.squalls = [];
    w.moths = [];
    w.callouts = [];
    inputRef.current.pointerDown = false;
    solsticeAudio.playTap();
    pushHud();
  }, [pushHud]);

  const handleToggleMute = useCallback(() => {
    solsticeAudio.toggleMute();
    pushHud();
  }, [pushHud]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const fitCanvas = () => {
      const rect = host.getBoundingClientRect();
      const cw = Math.max(320, Math.floor(rect.width));
      const ch = Math.max(400, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!worldRef.current) {
        worldRef.current = createValleyWorld(cw, ch);
      } else {
        resizeValleyWorld(worldRef.current, cw, ch);
      }
      setHud(buildHudState(worldRef.current));
    };

    fitCanvas();
    const observer = new ResizeObserver(fitCanvas);
    observer.observe(host);

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const inp = inputRef.current;
      const w = worldRef.current;

      if (k === 'arrowleft' || k === 'a') {
        inp.left = true;
        inp.pointerDown = false;
        e.preventDefault();
      } else if (k === 'arrowright' || k === 'd') {
        inp.right = true;
        inp.pointerDown = false;
        e.preventDefault();
      } else if (k === 'arrowup' || k === 'w') {
        inp.up = true;
        inp.pointerDown = false;
        e.preventDefault();
      } else if (k === 'arrowdown' || k === 's') {
        inp.down = true;
        inp.pointerDown = false;
        e.preventDefault();
      } else if (k === 'p' || k === 'escape') {
        if (w && (w.phase === 'ACTIVE' || w.phase === 'PAUSED')) {
          handleTogglePause();
        }
      } else if (k === 'm') {
        handleToggleMute();
      } else if ((k === 'enter' || k === ' ') && !e.repeat) {
        if (w && (w.phase === 'TITLE' || w.phase === 'SUMMARY')) {
          e.preventDefault();
          handleStart();
        } else if (w && w.phase === 'PAUSED') {
          e.preventDefault();
          handleTogglePause();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const inp = inputRef.current;
      if (k === 'arrowleft' || k === 'a') inp.left = false;
      else if (k === 'arrowright' || k === 'd') inp.right = false;
      else if (k === 'arrowup' || k === 'w') inp.up = false;
      else if (k === 'arrowdown' || k === 's') inp.down = false;
    };

    const onVisibility = () => {
      const w = worldRef.current;
      if (document.hidden && w && w.phase === 'ACTIVE') {
        w.phase = 'PAUSED';
        inputRef.current.pointerDown = false;
        pushHud();
      }
    };

    const onBlur = () => {
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.up = false;
      inputRef.current.down = false;
      inputRef.current.pointerDown = false;
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);

    let raf = 0;
    let prevTs = performance.now();
    let hudTimer = 0;
    let lastPhase = worldRef.current?.phase;

    const tick = (now: number) => {
      const dt = (now - prevTs) / 1000;
      prevTs = now;
      const w = worldRef.current;

      if (w) {
        stepValleyWorld(w, dt, inputRef.current);
        renderValley(ctx, w);

        hudTimer += dt;
        if (w.phase !== lastPhase || hudTimer >= 0.08) {
          lastPhase = w.phase;
          hudTimer = 0;
          setHud(buildHudState(w));
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleStart, handleToggleMute, handleTogglePause, pushHud]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = worldRef.current;
    if (!w || w.phase !== 'ACTIVE') return;
    solsticeAudio.unlock();
    const rect = e.currentTarget.getBoundingClientRect();
    inputRef.current.pointerDown = true;
    inputRef.current.isTouch = e.pointerType === 'touch';
    inputRef.current.pointerX = e.clientX - rect.left;
    inputRef.current.pointerY = e.clientY - rect.top;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!inputRef.current.pointerDown) return;
    const rect = e.currentTarget.getBoundingClientRect();
    inputRef.current.pointerX = e.clientX - rect.left;
    inputRef.current.pointerY = e.clientY - rect.top;
  };

  const onPointerEnd = () => {
    inputRef.current.pointerDown = false;
  };

  return (
    <main ref={hostRef} className="relative h-dvh w-screen overflow-hidden bg-[#0b132b] select-none">
      <canvas
        ref={canvasRef}
        aria-label="Solstice Gust winter harvest lantern runner canvas"
        className="block h-full w-full touch-none cursor-crosshair"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
      />

      {(hud.phase === 'ACTIVE' || hud.phase === 'PAUSED') && (
        <ValleyHud hud={hud} onTogglePause={handleTogglePause} onToggleMute={handleToggleMute} />
      )}

      {hud.phase === 'TITLE' && (
        <StartScreen hud={hud} onStart={handleStart} onToggleMute={handleToggleMute} />
      )}

      {hud.phase === 'PAUSED' && (
        <PauseScreen
          hud={hud}
          onResume={handleTogglePause}
          onRestart={handleStart}
          onTitle={handleToTitle}
          onToggleMute={handleToggleMute}
        />
      )}

      {hud.phase === 'SUMMARY' && (
        <SummaryScreen hud={hud} onRestart={handleStart} onTitle={handleToTitle} />
      )}
    </main>
  );
}
