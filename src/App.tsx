import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, CloudRain, Coffee, Music, Volume2, VolumeX } from 'lucide-react';
import { Header } from './components/Header';
import { SageCursor } from './components/SageCursor';
import { FocusView, HabitsView, NotesView, SettingsView } from './components/Views';
import { SylvaHero } from './shaders/landing-pages/SylvaHero';
import { ambientAudio } from './lib/ambientAudio';
import {
  DEFAULT_STATE,
  loadMindSpaceState,
  MOOD_OPTIONS,
  saveMindSpaceState,
  type FocusMusicSettings,
  type MindSpaceSettings,
  type MindSpaceState,
  type MoodId,
  type NavView,
  type SoundLevels,
} from './lib/types';

const MOOD_BACKGROUNDS_DAY: Record<MoodId, { base: string; pool: string; filter: string }> = {
  calm: {
    base: '#4a4d44',
    pool: 'rgba(238,243,231,0.48)',
    filter: 'none',
  },
  focused: {
    base: '#424942',
    pool: 'rgba(226,238,228,0.46)',
    filter: 'saturate(0.95) contrast(1.03)',
  },
  restless: {
    base: '#3f4742',
    pool: 'rgba(212,226,216,0.38)',
    filter: 'brightness(0.92) saturate(0.9) hue-rotate(6deg)',
  },
  tired: {
    base: '#4d4a40',
    pool: 'rgba(244,234,212,0.44)',
    filter: 'brightness(0.94) sepia(0.08) saturate(0.94)',
  },
  inspired: {
    base: '#4d5244',
    pool: 'rgba(246,248,226,0.54)',
    filter: 'brightness(1.06) saturate(1.08)',
  },
};

const MOOD_BACKGROUNDS_NIGHT: Record<MoodId, { base: string; pool: string; filter: string }> = {
  calm: {
    base: '#0d1610',
    pool: 'rgba(130,174,142,0.22)',
    filter: 'brightness(0.68) contrast(1.08) saturate(0.84) hue-rotate(-6deg)',
  },
  focused: {
    base: '#0b130f',
    pool: 'rgba(122,166,148,0.22)',
    filter: 'brightness(0.66) contrast(1.1) saturate(0.78) hue-rotate(4deg)',
  },
  restless: {
    base: '#0a1412',
    pool: 'rgba(104,158,144,0.18)',
    filter: 'brightness(0.6) contrast(1.06) saturate(0.8) hue-rotate(10deg)',
  },
  tired: {
    base: '#10150f',
    pool: 'rgba(156,172,134,0.16)',
    filter: 'brightness(0.56) sepia(0.12) saturate(0.72)',
  },
  inspired: {
    base: '#0f1b13',
    pool: 'rgba(152,202,158,0.26)',
    filter: 'brightness(0.74) contrast(1.08) saturate(0.94) hue-rotate(-4deg)',
  },
};

const MINDSPACE_FRAME_STYLE_ID = 'mindspace-sylva-theme';

export default function App() {
  const [state, setState] = useState<MindSpaceState>(() => loadMindSpaceState());
  const [activeView, setActiveView] = useState<NavView>('mood');
  const [dockExpanded, setDockExpanded] = useState(true);
  const sylvaHostRef = useRef<HTMLDivElement | null>(null);

  // Focus timer state lives at root so countdown continues seamlessly across views
  const [secondsLeft, setSecondsLeft] = useState(() => state.focusMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Apply Night Mode class to <html> so Tailwind v4 @custom-variant dark and CSS vars stay in sync
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.nightMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.nightMode]);

  // Persist to localStorage
  useEffect(() => {
    saveMindSpaceState(state);
  }, [state]);

  // Sync mute state cleanly when toggled
  useEffect(() => {
    ambientAudio.unlockAndSync(state.sounds, state.settings.muted);
  }, [state.settings.muted, state.sounds]);

  // Sync soothing Focus Music playback
  useEffect(() => {
    ambientAudio.syncFocusMusic(
      state.focusMusic.track,
      state.focusMusic.volume,
      state.focusMusic.playing,
      state.settings.muted,
    );
  }, [state.focusMusic.track, state.focusMusic.volume, state.focusMusic.playing, state.settings.muted]);

  // Clean up audio engine on unmount
  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  // Forward pointer moves from MindSpace overlays into the live SylvaHero iframe
  // so authored moss parting and camera parallax remain responsive everywhere.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const iframe = sylvaHostRef.current?.querySelector('iframe');
      const win = iframe?.contentWindow;
      if (!win || !iframe) return;
      const rect = iframe.getBoundingClientRect();
      try {
        const FramePointerEvent =
          (win as Window & typeof globalThis).PointerEvent ?? PointerEvent;
        win.dispatchEvent(
          new FramePointerEvent('pointermove', {
            clientX: e.clientX - rect.left,
            clientY: e.clientY - rect.top,
            pointerType: e.pointerType || 'mouse',
            bubbles: true,
          }),
        );
      } catch {
        // Ignore cross-frame dispatch errors if frame is mid-navigation
      }
    };
    const onLeave = () => {
      const iframe = sylvaHostRef.current?.querySelector('iframe');
      const win = iframe?.contentWindow;
      if (!win) return;
      try {
        const FramePointerEvent =
          (win as Window & typeof globalThis).PointerEvent ?? PointerEvent;
        win.dispatchEvent(new FramePointerEvent('pointerleave'));
      } catch {
        // ignore
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Working focus countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setState((curr) => ({
            ...curr,
            completedSessions: curr.completedSessions + 1,
            focusMusic: curr.focusMusic.autoPlay ? { ...curr.focusMusic, playing: false } : curr.focusMusic,
          }));
          if (state.settings.chimeOnComplete) {
            ambientAudio.playCompletionChime(state.settings.muted);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, state.settings.chimeOnComplete, state.settings.muted]);

  const currentMood = MOOD_OPTIONS.find((m) => m.id === state.mood) ?? MOOD_OPTIONS[0];
  const anySoundOn = state.sounds.rain > 0 || state.sounds.lofi > 0 || state.sounds.cafe > 0;
  const dimmed = activeView !== 'mood';

  // Apply Night Mode & Mood atmosphere to the exact ThreeUI SylvaHero iframe
  // without altering the authored HTML file on disk or its Three.js shaders.
  const applySylvaAtmosphere = useCallback(
    (frame: HTMLIFrameElement) => {
      const doc = frame.contentDocument;
      if (!doc || !doc.head) return;

      const palette = state.settings.nightMode
        ? MOOD_BACKGROUNDS_NIGHT[state.mood]
        : MOOD_BACKGROUNDS_DAY[state.mood];

      let styleEl = doc.getElementById(MINDSPACE_FRAME_STYLE_ID) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = doc.createElement('style');
        styleEl.id = MINDSPACE_FRAME_STYLE_ID;
        doc.head.appendChild(styleEl);
      }

      const dimBrightness = dimmed ? 0.84 : 1;
      const lightScale = 0.68 + (state.settings.breeze / 100) * 0.42; // ~0.76x at 20% to 1.10x at 100%
      const combinedBrightness = (dimBrightness * lightScale).toFixed(3);
      const baseFilter = palette.filter === 'none' ? '' : `${palette.filter} `;
      const sceneFilter = `${baseFilter}brightness(${combinedBrightness})`;

      styleEl.textContent = `
        html, body {
          background: ${palette.base} !important;
          transition: background-color 480ms cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        body::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            radial-gradient(72% 46% at 50% 114%, ${palette.pool} 0%, transparent 74%),
            radial-gradient(64% 52% at 27% 84%, rgba(232,238,222,0.07) 0%, transparent 72%),
            radial-gradient(70% 60% at 92% 8%, rgba(16,20,14,0.16) 0%, transparent 68%);
          visibility: visible !important;
          transition: opacity 480ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        #scene {
          filter: ${sceneFilter};
          transition: opacity 0.7s cubic-bezier(.22,.61,.36,1), filter 420ms cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
      `;
    },
    [state.mood, state.settings.nightMode, state.settings.breeze, dimmed],
  );

  const handleSelectMood = useCallback((mood: MoodId) => {
    setState((prev) => ({ ...prev, mood }));
  }, []);

  const handleSoundChange = useCallback((key: keyof SoundLevels, value: number) => {
    setState((prev) => {
      const nextSounds = { ...prev.sounds, [key]: value };
      const nextMuted = value > 0 && prev.settings.muted ? false : prev.settings.muted;
      ambientAudio.unlockAndSync(nextSounds, nextMuted);
      return {
        ...prev,
        sounds: nextSounds,
        settings: nextMuted !== prev.settings.muted ? { ...prev.settings, muted: nextMuted } : prev.settings,
      };
    });
  }, []);

  const handleToggleNightMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, nightMode: !prev.settings.nightMode },
    }));
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<MindSpaceSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleToggleHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, completed: !h.completed } : h)),
    }));
  }, []);

  const handleUpdateHabitLabel = useCallback((id: string, label: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, label } : h)),
    }));
  }, []);

  const handleResetHabits = useCallback(() => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => ({ ...h, completed: false })),
    }));
  }, []);

  const handleCreateNote = useCallback(() => {
    const id = `note-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      notes: [{ id, title: 'Untitled note', content: '', updatedAt: Date.now() }, ...prev.notes],
      activeNoteId: id,
    }));
  }, []);

  const handleUpdateNote = useCallback((id: string, patch: { title?: string; content?: string }) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
    }));
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    setState((prev) => {
      if (prev.notes.length <= 1) return prev;
      const remaining = prev.notes.filter((n) => n.id !== id);
      return {
        ...prev,
        notes: remaining,
        activeNoteId: prev.activeNoteId === id ? remaining[0].id : prev.activeNoteId,
      };
    });
  }, []);

  const handleUpdateFocusMusic = useCallback((patch: Partial<FocusMusicSettings>) => {
    setState((prev) => {
      const nextMusic = { ...prev.focusMusic, ...patch };
      const shouldUnmute = Boolean(patch.playing && prev.settings.muted);
      return {
        ...prev,
        focusMusic: nextMusic,
        settings: shouldUnmute ? { ...prev.settings, muted: false } : prev.settings,
      };
    });
  }, []);

  const handleSelectDuration = useCallback((minutes: number) => {
    setTimerRunning(false);
    setSecondsLeft(minutes * 60);
    setState((prev) => ({
      ...prev,
      focusMinutes: minutes,
      focusMusic: prev.focusMusic.autoPlay ? { ...prev.focusMusic, playing: false } : prev.focusMusic,
    }));
  }, []);

  const handleToggleTimer = useCallback(() => {
    const willRun = secondsLeft === 0 ? true : !timerRunning;
    if (secondsLeft === 0) {
      setSecondsLeft(state.focusMinutes * 60);
    }
    setTimerRunning(willRun);
    setState((prev) => {
      if (!prev.focusMusic.autoPlay || prev.focusMusic.track === 'off') return prev;
      return {
        ...prev,
        focusMusic: { ...prev.focusMusic, playing: willRun },
        settings: willRun && prev.settings.muted ? { ...prev.settings, muted: false } : prev.settings,
      };
    });
  }, [secondsLeft, timerRunning, state.focusMinutes]);

  const handleResetTimer = useCallback(() => {
    setTimerRunning(false);
    setSecondsLeft(state.focusMinutes * 60);
    setState((prev) => ({
      ...prev,
      focusMusic: prev.focusMusic.autoPlay ? { ...prev.focusMusic, playing: false } : prev.focusMusic,
    }));
  }, [state.focusMinutes]);

  const handleResetAllData = useCallback(() => {
    setTimerRunning(false);
    setSecondsLeft(DEFAULT_STATE.focusMinutes * 60);
    setState({
      ...DEFAULT_STATE,
      notes: DEFAULT_STATE.notes.map((n) => ({ ...n, updatedAt: Date.now() })),
    });
    try {
      window.localStorage.removeItem('mindspace.sanctuary.v1');
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Exact ThreeUI SylvaHero (Living Green) component */}
      <div
        ref={sylvaHostRef}
        className="ms-sylva-host pointer-events-none fixed inset-0 z-0"
        style={{
          background: state.settings.nightMode
            ? MOOD_BACKGROUNDS_NIGHT[state.mood].base
            : MOOD_BACKGROUNDS_DAY[state.mood].base,
        }}
      >
        <SylvaHero
          variant="living-green"
          headingFont="lexend"
          bodyFont="lexend"
          headingWeight="300"
          bodyWeight="300"
          primaryColor="#ffffff"
          headingSize={63}
          bodySize={16.5}
          headingLetterSpacing={-0.006}
          backgroundCanvasSelector="#scene"
          applyScene={applySylvaAtmosphere}
          style={{
            background: state.settings.nightMode
              ? MOOD_BACKGROUNDS_NIGHT[state.mood].base
              : MOOD_BACKGROUNDS_DAY[state.mood].base,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Desktop-only sage-green breathing cursor aura, Night Mode flashlight beam & click ripples */}
      <SageCursor enabled={state.settings.customCursor} nightMode={state.settings.nightMode} />

      {/* Clean 3-zone top bar */}
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        nightMode={state.settings.nightMode}
        onToggleNightMode={handleToggleNightMode}
      />

      {/* Main Content Layer */}
      {activeView === 'mood' ? (
        <main className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-5 pt-24 pb-5 sm:px-8 sm:pt-28 sm:pb-6">
          {/* Serene ivory editorial headline over the open upper portion of SylvaHero */}
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
            <h1
              className="font-display text-balance text-4xl font-medium leading-[1.06] tracking-tight text-[#f6f7f2] sm:text-6xl"
              style={{
                textShadow: state.settings.nightMode
                  ? '0 2px 26px rgba(4, 10, 6, 0.78)'
                  : '0 2px 22px rgba(24, 30, 22, 0.55)',
              }}
            >
              {currentMood.headline}
            </h1>
            <p
              className="mt-2.5 max-w-md text-sm leading-relaxed text-[#eceee6]/90 sm:text-[15px]"
              style={{
                textShadow: state.settings.nightMode
                  ? '0 1px 16px rgba(4, 10, 6, 0.8)'
                  : '0 1px 16px rgba(24, 30, 22, 0.58)',
              }}
            >
              {currentMood.reflection}
            </p>
          </div>

          {/* Unobstructed 3D SylvaHero Living Green viewport center */}
          <div className="flex-1" aria-hidden="true" />

          {/* Unified collapsible bottom glassmorphic dock (Mood selector + Rain / Lo-Fi / Cafe sound sliders) */}
          <div className="pointer-events-auto mx-auto flex w-full max-w-[940px] flex-col items-center">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              aria-expanded={dockExpanded}
              className="ms-glass mb-2 inline-flex h-7 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium text-[var(--ms-ink-muted)] transition-colors hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Hide controls
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Show controls
                </>
              )}
            </button>

            <div
              className={`ms-glass w-full overflow-hidden rounded-3xl transition-all duration-300 ease-out ${
                dockExpanded
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none max-h-0 translate-y-6 border-0 py-0 opacity-0'
              }`}
            >
              <div className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                {/* 5-option Mood Selector */}
                <div className="min-w-0">
                  <div className="mb-2 flex items-center justify-between px-0.5">
                    <span className="text-xs font-medium text-[var(--ms-ink-muted)]">
                      Current mood
                    </span>
                    <span className="text-xs text-[var(--ms-ink-muted)] lg:hidden">
                      {currentMood.label}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Select your current mood"
                    className="flex flex-wrap gap-1 rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-accent-soft)]/45 p-1 sm:grid sm:grid-cols-5"
                  >
                    {MOOD_OPTIONS.map((option) => {
                      const active = state.mood === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSelectMood(option.id)}
                          className={`h-9 min-w-[64px] flex-1 shrink-0 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] sm:min-w-0 sm:px-3.5 ${
                            active
                              ? 'bg-[var(--ms-accent)] text-[var(--ms-accent-ink)]'
                              : 'text-[var(--ms-ink-muted)] hover:bg-[var(--ms-accent-soft)] hover:text-[var(--ms-ink)]'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vertical hairline divider on desktop */}
                <div className="hidden h-12 w-px shrink-0 bg-[var(--ms-border)] lg:block" aria-hidden="true" />

                {/* Rain / Lo-Fi / Cafe Sound Sliders */}
                <div className="flex-1">
                  <div className="mb-2 flex items-center justify-between px-0.5">
                    <span className="text-xs font-medium text-[var(--ms-ink-muted)]">
                      Ambient sound
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateSettings({ muted: !state.settings.muted })}
                      aria-label={state.settings.muted ? 'Unmute ambient sound' : 'Mute ambient sound'}
                      className="inline-flex items-center gap-1 text-xs text-[var(--ms-ink-muted)] transition-colors hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
                    >
                      {state.settings.muted || !anySoundOn ? (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{state.settings.muted ? 'Muted' : anySoundOn ? 'Active' : 'Off'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
                    <SoundSlider
                      label="Rain"
                      value={state.sounds.rain}
                      icon={<CloudRain className="h-3.5 w-3.5" aria-hidden="true" />}
                      onChange={(val) => handleSoundChange('rain', val)}
                    />
                    <SoundSlider
                      label="Lo-Fi"
                      value={state.sounds.lofi}
                      icon={<Music className="h-3.5 w-3.5" aria-hidden="true" />}
                      onChange={(val) => handleSoundChange('lofi', val)}
                    />
                    <SoundSlider
                      label="Cafe"
                      value={state.sounds.cafe}
                      icon={<Coffee className="h-3.5 w-3.5" aria-hidden="true" />}
                      onChange={(val) => handleSoundChange('cafe', val)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      ) : (
        <main className="ms-scroll relative z-10 flex h-full items-start justify-center overflow-y-auto px-4 pt-24 pb-10 sm:items-center sm:px-8 sm:pt-20">
          {activeView === 'habits' && (
            <HabitsView
              habits={state.habits}
              onToggleHabit={handleToggleHabit}
              onUpdateHabitLabel={handleUpdateHabitLabel}
              onResetHabits={handleResetHabits}
            />
          )}
          {activeView === 'notes' && (
            <NotesView
              notes={state.notes}
              activeNoteId={state.activeNoteId}
              onSelectNote={(id) => setState((prev) => ({ ...prev, activeNoteId: id }))}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}
          {activeView === 'focus' && (
            <FocusView
              durationMinutes={state.focusMinutes}
              secondsLeft={secondsLeft}
              isRunning={timerRunning}
              completedSessions={state.completedSessions}
              focusMusic={state.focusMusic}
              globalMuted={state.settings.muted}
              onSelectDuration={handleSelectDuration}
              onToggleRun={handleToggleTimer}
              onReset={handleResetTimer}
              onUpdateMusic={handleUpdateFocusMusic}
            />
          )}
          {activeView === 'settings' && (
            <SettingsView
              settings={state.settings}
              onUpdateSettings={handleUpdateSettings}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      )}
    </div>
  );
}

interface SoundSliderProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  onChange: (value: number) => void;
}

function SoundSlider({ label, value, icon, onChange }: SoundSliderProps) {
  return (
    <label className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ms-ink)]">
          <span className="text-[var(--ms-ink-muted)]">{icon}</span>
          {label}
        </span>
        <span className="font-mono-tab text-[var(--ms-ink-muted)]">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label={`${label} sound volume`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ms-slider"
        style={{ ['--slider-pct' as string]: `${value}%` }}
      />
    </label>
  );
}
