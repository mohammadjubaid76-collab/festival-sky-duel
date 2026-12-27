import { Flame, Pause, Play, Shield, Volume2, VolumeX, Wind } from 'lucide-react';
import { MAX_MULTIPLIER } from '../game/solsticePalette';
import type { ValleyHudState } from '../game/worldTypes';

interface ValleyHudProps {
  hud: ValleyHudState;
  onTogglePause: () => void;
  onToggleMute: () => void;
}

function FlamePip({ lit }: { lit: boolean }) {
  return (
    <Flame
      className={`h-4 w-4 transition-opacity duration-150 ${
        lit ? 'fill-amber-400 text-amber-200' : 'text-slate-400/35'
      }`}
      aria-hidden="true"
    />
  );
}

export function ValleyHud({ hud, onTogglePause, onToggleMute }: ValleyHudProps) {
  const multiplier = Math.min(MAX_MULTIPLIER, 1 + Math.floor(Math.max(0, hud.combo - 1) / 3)) * (hud.surgeActive ? 2 : 1);
  const surgePct = Math.round((hud.surgeActive ? hud.surgeRemainingRatio : hud.surgeRatio) * 100);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-2.5 sm:px-5 sm:pt-3.5">
      {/* Left: Score, Combo & Surge Charge */}
      <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl bg-slate-950/60 px-3 py-2 text-slate-50 backdrop-blur-md">
        <div className="flex items-baseline gap-2.5">
          <span className="font-figures text-xl leading-none font-bold tracking-tight text-amber-50 sm:text-2xl">
            {hud.score.toLocaleString()}
          </span>
          {hud.combo > 0 && (
            <span className="font-figures text-xs font-semibold whitespace-nowrap text-amber-300">
              ×{multiplier} · {hud.combo} chain
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative h-1.5 w-28 overflow-hidden rounded-full bg-white/15 sm:w-36">
            <div
              className={`h-full origin-left rounded-full transition-transform duration-100 ease-out ${
                hud.surgeActive
                  ? 'bg-gradient-to-r from-yellow-200 via-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-sky-300 via-amber-300 to-orange-400'
              }`}
              style={{ transform: `scaleX(${Math.max(0.02, surgePct / 100)})` }}
            />
          </div>
          <span className="font-figures text-[11px] font-medium whitespace-nowrap text-slate-200/90">
            {hud.surgeActive ? 'Surge' : `Surge ${surgePct}%`}
          </span>
        </div>
      </div>

      {/* Center: Distance, Tier & Wind Speed */}
      <div className="hidden items-center gap-3 rounded-xl bg-slate-950/60 px-3.5 py-2 text-xs text-slate-100 backdrop-blur-md md:flex">
        <span className="font-figures font-semibold whitespace-nowrap text-amber-100">
          {hud.distanceMeters.toLocaleString()} m
        </span>
        <span aria-hidden="true" className="text-white/25">·</span>
        <span className="whitespace-nowrap text-slate-200/90">Tier {hud.tier}</span>
        <span aria-hidden="true" className="text-white/25">·</span>
        <span className={`inline-flex items-center gap-1 whitespace-nowrap ${hud.surfing ? 'font-semibold text-sky-300' : 'text-slate-200/85'}`}>
          <Wind className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-figures">{hud.windSpeedKph} km/h</span>
          {hud.surfing && <span>Draft</span>}
        </span>
      </div>

      {/* Right: Flame Vitality, Halo & Action Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <div className="flex flex-col items-end gap-1 rounded-xl bg-slate-950/60 px-2.5 py-2 backdrop-blur-md sm:px-3">
          <div className="flex items-center gap-1" aria-label={`Lantern flames: ${hud.flames} of ${hud.maxFlames}`}>
            {hud.hasHalo && (
              <Shield className="mr-0.5 h-4 w-4 fill-sky-400/25 text-sky-300" aria-label="Hearth Halo active" />
            )}
            {Array.from({ length: hud.maxFlames }).map((_, idx) => (
              <FlamePip key={idx} lit={idx < hud.flames} />
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] leading-none whitespace-nowrap text-slate-200/80">
            <span className="font-figures md:hidden">{hud.distanceMeters} m</span>
            <span className="hidden md:inline">{hud.skyLabel}</span>
            <span aria-hidden="true" className="opacity-45 md:hidden">·</span>
            <span className="md:hidden">T{hud.tier}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
          title={hud.muted ? 'Unmute (M)' : 'Mute (M)'}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/60 text-slate-100 backdrop-blur-md transition-colors hover:bg-slate-900/80 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
        >
          {hud.muted ? <VolumeX className="h-5 w-5 text-slate-300/75" /> : <Volume2 className="h-5 w-5 text-amber-200" />}
        </button>

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={hud.phase === 'PAUSED' ? 'Resume game' : 'Pause game'}
          title={hud.phase === 'PAUSED' ? 'Resume (P)' : 'Pause (P)'}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/60 text-slate-100 backdrop-blur-md transition-colors hover:bg-slate-900/80 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
        >
          {hud.phase === 'PAUSED' ? <Play className="h-5 w-5 text-amber-300" /> : <Pause className="h-5 w-5 text-slate-100" />}
        </button>
      </div>
    </header>
  );
}
