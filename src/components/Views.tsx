import { useState } from 'react';
import { Check, Music, Pause, Play, Plus, RotateCcw, Trash2, Volume2, VolumeX } from 'lucide-react';
import type {
  FocusMusicSettings,
  FocusMusicTrack,
  HabitItem,
  MindSpaceSettings,
  StudyNote,
} from '../lib/types';

/* -------------------------------------------------------------------------- */
/*                                 Habits View                                */
/* -------------------------------------------------------------------------- */

interface HabitsViewProps {
  habits: HabitItem[];
  onToggleHabit: (id: string) => void;
  onUpdateHabitLabel: (id: string, label: string) => void;
  onResetHabits: () => void;
}

export function HabitsView({ habits, onToggleHabit, onUpdateHabitLabel, onResetHabits }: HabitsViewProps) {
  const completedCount = habits.filter((h) => h.completed).length;
  const pct = Math.round((completedCount / habits.length) * 100);

  return (
    <section className="ms-glass-strong ms-panel-enter mx-auto w-full max-w-2xl rounded-3xl p-6 sm:p-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ms-border)] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--ms-ink)] sm:text-4xl">
            Daily Habits
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ms-ink-muted)]">
            <span className="font-mono-tab">{completedCount}</span> of {habits.length} completed
            <span className="mx-2 opacity-50" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tab">{pct}%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onResetHabits}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--ms-border)] px-3.5 text-xs font-medium text-[var(--ms-ink-muted)] transition-colors hover:bg-[var(--ms-accent-soft)] hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset day
        </button>
      </div>

      {/* Subtle completion bar */}
      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ms-track)]" aria-hidden="true">
        <div
          className="h-full rounded-full bg-[var(--ms-accent)] transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="mt-6 divide-y divide-[var(--ms-border)]">
        {habits.map((habit) => (
          <li key={habit.id} className="flex items-center gap-4 py-3.5">
            <button
              type="button"
              role="checkbox"
              aria-checked={habit.completed}
              aria-label={`Mark "${habit.label}" as ${habit.completed ? 'incomplete' : 'complete'}`}
              onClick={() => onToggleHabit(habit.id)}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] ${
                habit.completed
                  ? 'border-[var(--ms-accent)] bg-[var(--ms-accent)] text-[var(--ms-accent-ink)]'
                  : 'border-[var(--ms-border)] bg-transparent text-transparent hover:border-[var(--ms-accent)]'
              }`}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            </button>

            <input
              type="text"
              value={habit.label}
              aria-label="Edit habit description"
              onChange={(e) => onUpdateHabitLabel(habit.id, e.target.value)}
              className={`w-full bg-transparent text-[15px] outline-none transition-opacity focus-visible:underline focus-visible:decoration-[var(--ms-accent)] focus-visible:underline-offset-4 ${
                habit.completed
                  ? 'text-[var(--ms-ink-muted)] line-through opacity-75'
                  : 'text-[var(--ms-ink)]'
              }`}
            />
          </li>
        ))}
      </ul>

      <p className="mt-5 text-xs text-[var(--ms-ink-muted)]">
        Click any line to customize your five daily rituals. Changes save automatically on this device.
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Notes View                                 */
/* -------------------------------------------------------------------------- */

interface NotesViewProps {
  notes: StudyNote[];
  activeNoteId: string;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onUpdateNote: (id: string, patch: { title?: string; content?: string }) => void;
  onDeleteNote: (id: string) => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function NotesView({
  notes,
  activeNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const activeNote = notes.find((n) => n.id === activeNoteId) ?? notes[0];
  const wordCount = activeNote.content.trim()
    ? activeNote.content.trim().split(/\s+/).length
    : 0;

  return (
    <section className="ms-glass-strong ms-panel-enter mx-auto grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl md:min-h-[460px] md:grid-cols-[240px_1fr]">
      {/* Note index column */}
      <aside className="flex flex-col border-b border-[var(--ms-border)] p-4 md:border-r md:border-b-0">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <h1 className="font-display text-2xl font-medium text-[var(--ms-ink)]">Notes</h1>
          <button
            type="button"
            onClick={onCreateNote}
            aria-label="Create new note"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--ms-border)] text-[var(--ms-ink)] transition-colors hover:bg-[var(--ms-accent)] hover:text-[var(--ms-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="ms-scroll flex max-h-40 flex-row gap-1.5 overflow-x-auto md:max-h-[370px] md:flex-col md:overflow-y-auto md:overflow-x-hidden">
          {notes.map((note) => {
            const selected = note.id === activeNote.id;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onSelectNote(note.id)}
                className={`w-44 shrink-0 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] md:w-full ${
                  selected
                    ? 'bg-[var(--ms-accent-soft)] text-[var(--ms-ink)]'
                    : 'text-[var(--ms-ink-muted)] hover:bg-[var(--ms-accent-soft)]/60 hover:text-[var(--ms-ink)]'
                }`}
              >
                <div className="truncate text-sm font-medium">{note.title || 'Untitled note'}</div>
                <div className="mt-0.5 text-xs opacity-70">{formatRelativeTime(note.updatedAt)}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Editable note sheet */}
      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--ms-border)] pb-4">
          <input
            type="text"
            value={activeNote.title}
            placeholder="Note title"
            aria-label="Note title"
            onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
            className="font-display w-full bg-transparent text-2xl font-medium tracking-tight text-[var(--ms-ink)] placeholder:opacity-45 focus:outline-none sm:text-3xl"
          />

          {notes.length > 1 && (
            <button
              type="button"
              onClick={() => onDeleteNote(activeNote.id)}
              aria-label="Delete current note"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--ms-ink-muted)] transition-colors hover:bg-[var(--ms-accent-soft)] hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <textarea
          value={activeNote.content}
          placeholder="Write freely — thoughts, lecture takeaways, or quiet reflections..."
          aria-label="Note content"
          onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
          className="ms-scroll mt-5 min-h-[220px] w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[var(--ms-ink)] placeholder:opacity-45 focus:outline-none sm:min-h-[290px]"
        />

        <div className="mt-4 flex items-center justify-between border-t border-[var(--ms-border)] pt-3 text-xs text-[var(--ms-ink-muted)]">
          <span>
            <span className="font-mono-tab">{wordCount}</span> {wordCount === 1 ? 'word' : 'words'}
            <span className="mx-2 opacity-50" aria-hidden="true">
              ·
            </span>
            Saved {formatRelativeTime(activeNote.updatedAt)}
          </span>
          <span>Auto-saved locally</span>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Focus View                                 */
/* -------------------------------------------------------------------------- */

interface FocusViewProps {
  durationMinutes: number;
  secondsLeft: number;
  isRunning: boolean;
  completedSessions: number;
  focusMusic: FocusMusicSettings;
  globalMuted: boolean;
  onSelectDuration: (minutes: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onUpdateMusic: (patch: Partial<FocusMusicSettings>) => void;
}

const PRESETS = [
  { label: '5m Break', minutes: 5 },
  { label: '15m', minutes: 15 },
  { label: '25m', minutes: 25 },
  { label: '45m', minutes: 45 },
  { label: '60m', minutes: 60 },
];

const MUSIC_TRACKS: Array<{ id: FocusMusicTrack; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'piano', label: 'Forest Piano' },
  { id: 'pad', label: 'Soft Pad' },
  { id: 'chimes', label: 'Chimes' },
];

export function FocusView({
  durationMinutes,
  secondsLeft,
  isRunning,
  completedSessions,
  focusMusic,
  globalMuted,
  onSelectDuration,
  onToggleRun,
  onReset,
  onUpdateMusic,
}: FocusViewProps) {
  const totalSeconds = Math.max(1, durationMinutes * 60);
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="ms-glass-strong ms-panel-enter mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl p-6 text-center sm:p-8">
      <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--ms-ink)] sm:text-4xl">
        Focus Timer
      </h1>
      <p className="mt-1 text-sm text-[var(--ms-ink-muted)]">
        <span className="font-mono-tab">{completedSessions}</span>{' '}
        {completedSessions === 1 ? 'session' : 'sessions'} completed
        <span className="mx-2 opacity-50" aria-hidden="true">
          ·
        </span>
        {secondsLeft === 0 ? 'Complete' : isRunning ? 'In progress' : 'Ready'}
      </p>

      {/* Preset selector */}
      <div
        role="group"
        aria-label="Focus duration presets"
        className="mt-6 flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-accent-soft)]/50 p-1"
      >
        {PRESETS.map((preset) => {
          const active = durationMinutes === preset.minutes;
          return (
            <button
              key={preset.minutes}
              type="button"
              onClick={() => onSelectDuration(preset.minutes)}
              className={`h-8 shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] ${
                active
                  ? 'bg-[var(--ms-accent)] text-[var(--ms-accent-ink)]'
                  : 'text-[var(--ms-ink-muted)] hover:text-[var(--ms-ink)]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Circular progress dial */}
      <div className="relative my-6 flex h-48 w-48 items-center justify-center sm:h-52 sm:w-52">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="var(--ms-track)"
            strokeWidth="4"
          />
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="var(--ms-accent)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono-tab text-5xl font-normal tracking-tight text-[var(--ms-ink)] sm:text-6xl"
            aria-live="off"
          >
            {mins}:{secs}
          </span>
        </div>
      </div>

      {/* Primary controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleRun}
          className="inline-flex h-11 min-w-[136px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[var(--ms-accent)] px-6 text-sm font-medium text-[var(--ms-accent-ink)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          {isRunning ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--ms-border)] text-[var(--ms-ink)] transition-colors hover:bg-[var(--ms-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Soothing Focus Music */}
      <div className="mt-7 w-full border-t border-[var(--ms-border)] pt-5 text-left">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ms-ink)]">
            <Music className="h-3.5 w-3.5 text-[var(--ms-ink-muted)]" aria-hidden="true" />
            <span>Soothing music</span>
            {globalMuted && (
              <span className="text-[var(--ms-ink-muted)]">· Muted</span>
            )}
          </div>

          <button
            type="button"
            disabled={focusMusic.track === 'off'}
            onClick={() => onUpdateMusic({ playing: !focusMusic.playing })}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--ms-border)] px-3 text-xs font-medium text-[var(--ms-ink)] transition-colors hover:bg-[var(--ms-accent-soft)] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
          >
            {focusMusic.playing && focusMusic.track !== 'off' ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                Listen
              </>
            )}
          </button>
        </div>

        {/* Track selector */}
        <div
          role="radiogroup"
          aria-label="Select focus music track"
          className="mt-3 grid grid-cols-2 gap-1 rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-accent-soft)]/45 p-1 sm:grid-cols-4"
        >
          {MUSIC_TRACKS.map((track) => {
            const active = focusMusic.track === track.id;
            return (
              <button
                key={track.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  onUpdateMusic({
                    track: track.id,
                    playing: track.id === 'off' ? false : true,
                  })
                }
                className={`h-8 whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] ${
                  active
                    ? 'bg-[var(--ms-accent)] text-[var(--ms-accent-ink)]'
                    : 'text-[var(--ms-ink-muted)] hover:text-[var(--ms-ink)]'
                }`}
              >
                {track.label}
              </button>
            );
          })}
        </div>

        {/* Volume & Auto-play */}
        <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex flex-1 items-center gap-3">
            <span className="sr-only">Focus music volume</span>
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--ms-ink-muted)]" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={100}
              value={focusMusic.volume}
              aria-label="Focus music volume"
              onChange={(e) => onUpdateMusic({ volume: Number(e.target.value) })}
              className="ms-slider"
              style={{ ['--slider-pct' as string]: `${focusMusic.volume}%` }}
            />
            <span className="font-mono-tab w-8 shrink-0 text-right text-xs text-[var(--ms-ink-muted)]">
              {focusMusic.volume}%
            </span>
          </label>

          <button
            type="button"
            role="switch"
            aria-checked={focusMusic.autoPlay}
            onClick={() => onUpdateMusic({ autoPlay: !focusMusic.autoPlay })}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-[var(--ms-ink-muted)] transition-colors hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                focusMusic.autoPlay
                  ? 'border-[var(--ms-accent)] bg-[var(--ms-accent)] text-[var(--ms-accent-ink)]'
                  : 'border-[var(--ms-border)] bg-transparent text-transparent'
              }`}
            >
              <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
            </span>
            Play with timer
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Settings View                               */
/* -------------------------------------------------------------------------- */

interface SettingsViewProps {
  settings: MindSpaceSettings;
  onUpdateSettings: (patch: Partial<MindSpaceSettings>) => void;
  onResetAllData: () => void;
}

export function SettingsView({ settings, onUpdateSettings, onResetAllData }: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section className="ms-glass-strong ms-panel-enter mx-auto w-full max-w-xl rounded-3xl p-6 sm:p-9">
      <div className="border-b border-[var(--ms-border)] pb-5">
        <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--ms-ink)] sm:text-4xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--ms-ink-muted)]">
          Tailor the woodland atmosphere, audio, and local preferences.
        </p>
      </div>

      <div className="mt-4 divide-y divide-[var(--ms-border)]">
        <SettingToggle
          label="Night Mode"
          description="Transform the forest and interface into a dark moonlit theme."
          checked={settings.nightMode}
          onChange={(nightMode) => onUpdateSettings({ nightMode })}
        />

        <SettingToggle
          label="Sage Cursor Glow"
          description="Show the soft pointer glow and click ripples on desktop."
          checked={settings.customCursor}
          onChange={(customCursor) => onUpdateSettings({ customCursor })}
        />

        <SettingToggle
          label="Mute Ambient Audio"
          description="Silence Rain, Lo-Fi, and Cafe soundscapes globally."
          checked={settings.muted}
          onChange={(muted) => onUpdateSettings({ muted })}
          icon={settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        />

        <SettingToggle
          label="Focus Completion Chime"
          description="Play a gentle three-note chime when a timer finishes."
          checked={settings.chimeOnComplete}
          onChange={(chimeOnComplete) => onUpdateSettings({ chimeOnComplete })}
        />

        {/* Forest light intensity slider */}
        <div className="py-5">
          <div className="mb-2.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[var(--ms-ink)]">Forest Light</div>
              <div className="mt-0.5 text-xs text-[var(--ms-ink-muted)]">
                Adjust canopy brightness across the living moss-root scene.
              </div>
            </div>
            <span className="font-mono-tab text-xs text-[var(--ms-ink-muted)]">{settings.breeze}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={settings.breeze}
            aria-label="Forest light intensity"
            onChange={(e) => onUpdateSettings({ breeze: Number(e.target.value) })}
            className="ms-slider"
            style={{ ['--slider-pct' as string]: `${Math.round(((settings.breeze - 20) / 80) * 100)}%` }}
          />
        </div>
      </div>

      {/* Inline reset confirmation (no window.confirm) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ms-border)] pt-5">
        <span className="text-xs text-[var(--ms-ink-muted)]">
          All moods, habits, and notes are stored locally in your browser.
        </span>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-xl border border-[var(--ms-border)] px-3.5 text-xs font-medium text-[var(--ms-ink-muted)] transition-colors hover:bg-[var(--ms-accent-soft)] hover:text-[var(--ms-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
          >
            Reset local data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="inline-flex h-9 items-center rounded-xl border border-[var(--ms-border)] px-3 text-xs font-medium text-[var(--ms-ink-muted)] hover:text-[var(--ms-ink)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmReset(false);
              }}
              className="inline-flex h-9 items-center rounded-xl bg-[var(--ms-accent)] px-3.5 text-xs font-medium text-[var(--ms-accent-ink)] hover:opacity-90"
            >
              Confirm reset
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

interface SettingToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  icon?: React.ReactNode;
}

function SettingToggle({ label, description, checked, onChange, icon }: SettingToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--ms-ink)]">
          {icon && <span className="text-[var(--ms-ink-muted)]" aria-hidden="true">{icon}</span>}
          <span>{label}</span>
        </div>
        <div className="mt-0.5 text-xs text-[var(--ms-ink-muted)]">{description}</div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
          checked
            ? 'border-[var(--ms-accent)] bg-[var(--ms-accent)]'
            : 'border-[var(--ms-border)] bg-[var(--ms-track)]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-[var(--ms-surface-strong)] shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
