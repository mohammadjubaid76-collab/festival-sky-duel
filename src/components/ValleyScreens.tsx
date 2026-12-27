import { ArrowRight, Flame, Move, Play, RotateCcw, Sparkles, Volume2, VolumeX, Wind } from 'lucide-react';
import type { ValleyHudState } from '../game/worldTypes';

interface StartScreenProps {
  hud: ValleyHudState;
  onStart: () => void;
  onToggleMute: () => void;
}

export function StartScreen({ hud, onStart, onToggleMute }: StartScreenProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="pointer-events-auto rounded-lg bg-slate-950/50 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-sm">
          <span>Winter Harvest Festival</span>
          <span aria-hidden="true" className="mx-1.5 opacity-45">·</span>
          <span className="font-figures text-amber-200">Best {hud.bestScore.toLocaleString()}</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
          className="pointer-events-auto flex h-11 items-center gap-2 rounded-lg bg-slate-950/50 px-3 text-xs font-medium text-slate-100 backdrop-blur-sm transition-colors hover:bg-slate-950/75 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none whitespace-nowrap"
        >
          {hud.muted ? <VolumeX className="h-4 w-4 text-slate-300/75" /> : <Volume2 className="h-4 w-4 text-amber-300" />}
          <span>{hud.muted ? 'Sound off' : 'Sound on'}</span>
        </button>
      </div>

      {/* Center Focal Title */}
      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        <div className="pointer-events-auto flex flex-col items-center rounded-2xl bg-slate-950/62 px-6 py-7 text-slate-50 shadow-2xl backdrop-blur-md sm:px-10 sm:py-9">
          <p className="text-xs font-medium tracking-wide text-amber-200/95">
            Festival-Based Game Development Challenge · Round 2
          </p>

          <h1
            className="font-editorial mt-2 text-balance text-4xl font-bold tracking-tight text-amber-50 sm:text-5xl md:text-6xl"
            style={{ textShadow: '0 2px 24px rgba(11, 19, 43, 0.7)' }}
          >
            Solstice Gust
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200/90 sm:text-base">
            Carry a glowing festival lantern across an aurora-lit winter valley. Surf silver wind currents, thread cedar toran gates, and kindle Solstice Surge to melt through snow squalls.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-8 py-3 text-base font-bold text-white shadow-lg shadow-slate-950/50 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:outline-none whitespace-nowrap"
          >
            <Play className="h-5 w-5 fill-white" aria-hidden="true" />
            <span>Begin Flight</span>
          </button>

          <p className="mt-2.5 text-xs text-slate-300/75">
            Press Enter or Space to start
          </p>
        </div>
      </div>

      {/* Controls & Rules Summary Strip */}
      <div className="pointer-events-auto mx-auto w-full max-w-3xl rounded-xl bg-slate-950/62 px-4 py-3 text-slate-100 backdrop-blur-md">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-4 sm:gap-y-0">
          <div className="flex items-center gap-2">
            <Move className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-semibold text-amber-50">Steer</div>
              <div className="truncate text-slate-300/80">Arrows, WASD, or Drag</div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:border-l sm:border-white/15 sm:pl-4">
            <Wind className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-semibold text-amber-50">Surf Drafts</div>
              <div className="truncate text-slate-300/80">Pull sparks & boost</div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:border-l sm:border-white/15 sm:pl-4">
            <Sparkles className="h-4 w-4 shrink-0 text-yellow-300" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-semibold text-amber-50">Thread Gates</div>
              <div className="truncate text-slate-300/80">Center pass = bonus</div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:border-l sm:border-white/15 sm:pl-4">
            <Flame className="h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-semibold text-amber-50">Solstice Surge</div>
              <div className="truncate text-slate-300/80">2× score & melt squalls</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PauseScreenProps {
  hud: ValleyHudState;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onToggleMute: () => void;
}

export function PauseScreen({ hud, onResume, onRestart, onTitle, onToggleMute }: PauseScreenProps) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-slate-950/90 p-6 text-center text-slate-50 shadow-2xl ring-1 ring-white/12 sm:p-8">
        <p className="text-xs font-medium text-amber-200/90">
          {hud.distanceMeters.toLocaleString()} m · Tier {hud.tier}
        </p>
        <h2 className="font-editorial mt-1 text-3xl font-bold tracking-tight text-amber-50">Paused</h2>

        <div className="mt-5 grid grid-cols-2 divide-x divide-white/12 border-y border-white/12 py-3.5">
          <div>
            <div className="text-[11px] text-slate-300/70">Score</div>
            <div className="font-figures text-xl font-bold text-amber-50">{hud.score.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-300/70">Best</div>
            <div className="font-figures text-xl font-bold text-amber-300">{hud.bestScore.toLocaleString()}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white transition-transform duration-150 hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:outline-none whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-white" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/18 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart</span>
          </button>

          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/6 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 whitespace-nowrap"
            >
              {hud.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-amber-300" />}
              <span>{hud.muted ? 'Sound off' : 'Sound on'}</span>
            </button>

            <button
              type="button"
              onClick={onTitle}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/6 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 whitespace-nowrap"
            >
              <span>Title</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SummaryScreenProps {
  hud: ValleyHudState;
  onRestart: () => void;
  onTitle: () => void;
}

export function SummaryScreen({ hud, onRestart, onTitle }: SummaryScreenProps) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/68 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-slate-950/92 p-6 text-center text-slate-50 shadow-2xl ring-1 ring-white/12 sm:p-8">
        <p className="text-xs font-medium text-amber-200">
          {hud.newRecord ? 'New Best Score' : `Tier ${hud.tier} Reached`} · {hud.skyLabel}
        </p>

        <h2 className="font-editorial mt-1.5 text-3xl font-bold tracking-tight text-amber-50 sm:text-4xl">
          Flame Out
        </h2>

        <div className="mt-5 grid grid-cols-2 divide-x divide-white/12 border-y border-white/12 py-4">
          <div className="px-2">
            <div className="text-xs text-slate-300/70">Score</div>
            <div className="font-figures mt-0.5 text-3xl font-bold text-amber-50">
              {hud.score.toLocaleString()}
            </div>
          </div>
          <div className="px-2">
            <div className="text-xs text-slate-300/70">Best Score</div>
            <div className="font-figures mt-0.5 text-3xl font-bold text-amber-300">
              {hud.bestScore.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-left">
          <div className="border-b border-white/8 pb-2.5">
            <div className="text-[11px] text-slate-300/65">Distance</div>
            <div className="font-figures text-lg font-semibold text-slate-50">{hud.distanceMeters.toLocaleString()} m</div>
          </div>
          <div className="border-b border-white/8 pb-2.5">
            <div className="text-[11px] text-slate-300/65">Max Combo</div>
            <div className="font-figures text-lg font-semibold text-slate-50">{hud.maxCombo}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-300/65">Gates / Center</div>
            <div className="font-figures text-lg font-semibold text-slate-50">
              {hud.gatesCleared} <span className="text-xs font-normal text-slate-300/60">/ {hud.perfectThreads}</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-300/65">Sparks / Melted</div>
            <div className="font-figures text-lg font-semibold text-slate-50">
              {hud.sparksCollected} <span className="text-xs font-normal text-slate-300/60">/ {hud.squallsMelted}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-950/40 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:outline-none whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Fly Again</span>
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/18 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none whitespace-nowrap"
          >
            Title
          </button>
        </div>

        <p className="mt-2.5 text-xs text-slate-300/60">
          Press Enter or Space to fly again
        </p>
      </div>
    </div>
  );
}
