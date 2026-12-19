export type NavView = 'mood' | 'habits' | 'notes' | 'focus' | 'settings';

export type MoodId = 'calm' | 'focused' | 'restless' | 'tired' | 'inspired';

export interface MoodOption {
  id: MoodId;
  label: string;
  reflection: string;
  headline: string;
  /** Subtle atmosphere modulation for the 3D living forest */
  windMultiplier: number;
  pollenSpeed: number;
  fogDay: string;
  fogNight: string;
  keyLightDay: string;
  keyLightNight: string;
  exposureDay: number;
  exposureNight: number;
  shaftOpacityDay: number;
  shaftOpacityNight: number;
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'calm',
    label: 'Calm',
    reflection: 'Soft moss light and unhurried air for gentle presence.',
    headline: 'Breathe in the quiet canopy.',
    windMultiplier: 0.85,
    pollenSpeed: 0.75,
    fogDay: '#dce3d2',
    fogNight: '#0c1610',
    keyLightDay: '#fff6de',
    keyLightNight: '#a8c8b6',
    exposureDay: 1.08,
    exposureNight: 0.92,
    shaftOpacityDay: 0.14,
    shaftOpacityNight: 0.09,
  },
  {
    id: 'focused',
    label: 'Focused',
    reflection: 'Crisp sunlit clearings and steady stillness for deep study.',
    headline: 'Clear ground for steady thought.',
    windMultiplier: 0.5,
    pollenSpeed: 0.5,
    fogDay: '#d7dfd0',
    fogNight: '#0a130e',
    keyLightDay: '#f7f8ea',
    keyLightNight: '#9dc0b2',
    exposureDay: 1.12,
    exposureNight: 0.96,
    shaftOpacityDay: 0.17,
    shaftOpacityNight: 0.1,
  },
  {
    id: 'restless',
    label: 'Restless',
    reflection: 'Deep forest shade and slow exhales to settle scattered energy.',
    headline: 'Let the noise drift past the pines.',
    windMultiplier: 1.25,
    pollenSpeed: 1.15,
    fogDay: '#cbd6c4',
    fogNight: '#0b1512',
    keyLightDay: '#e9efe0',
    keyLightNight: '#88b4a8',
    exposureDay: 1.0,
    exposureNight: 0.86,
    shaftOpacityDay: 0.1,
    shaftOpacityNight: 0.07,
  },
  {
    id: 'tired',
    label: 'Tired',
    reflection: 'Warm amber dusk drifting gently through sheltered ferns.',
    headline: 'Rest here for a quiet minute.',
    windMultiplier: 0.4,
    pollenSpeed: 0.42,
    fogDay: '#e2dfd0',
    fogNight: '#101610',
    keyLightDay: '#ffe9c6',
    keyLightNight: '#b6c4a4',
    exposureDay: 1.0,
    exposureNight: 0.82,
    shaftOpacityDay: 0.11,
    shaftOpacityNight: 0.06,
  },
  {
    id: 'inspired',
    label: 'Inspired',
    reflection: 'Bright ivory pollen and sunlit leaves alive with momentum.',
    headline: 'Follow the light between the roots.',
    windMultiplier: 1.05,
    pollenSpeed: 1.35,
    fogDay: '#e4ead8',
    fogNight: '#0e1912',
    keyLightDay: '#fff8db',
    keyLightNight: '#b8d8bd',
    exposureDay: 1.18,
    exposureNight: 1.02,
    shaftOpacityDay: 0.2,
    shaftOpacityNight: 0.12,
  },
];

export interface HabitItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface SoundLevels {
  rain: number;
  lofi: number;
  cafe: number;
}

export type FocusMusicTrack = 'off' | 'piano' | 'pad' | 'chimes';

export interface FocusMusicSettings {
  track: FocusMusicTrack;
  volume: number; // 0 to 100
  playing: boolean;
  autoPlay: boolean;
}

export interface MindSpaceSettings {
  nightMode: boolean;
  customCursor: boolean;
  muted: boolean;
  breeze: number; // 0 to 100
  chimeOnComplete: boolean;
}

export interface MindSpaceState {
  mood: MoodId;
  sounds: SoundLevels;
  habits: HabitItem[];
  notes: StudyNote[];
  activeNoteId: string;
  focusMinutes: number;
  completedSessions: number;
  focusMusic: FocusMusicSettings;
  settings: MindSpaceSettings;
}

export const DEFAULT_HABITS: HabitItem[] = [
  { id: 'h1', label: 'Drink a glass of water before beginning', completed: true },
  { id: 'h2', label: 'Complete one 25-minute focus session', completed: false },
  { id: 'h3', label: 'Silence notifications and extra tabs', completed: true },
  { id: 'h4', label: 'Step away for fresh air and stretch', completed: false },
  { id: 'h5', label: 'Write down one takeaway before closing', completed: false },
];

export const DEFAULT_NOTES: StudyNote[] = [
  {
    id: 'n1',
    title: 'Afternoon Reading Reflections',
    content:
      'Keep the first twenty minutes dedicated to the single chapter that matters most.\n\nKey question to return to: what makes an idea feel effortless to recall a week later? Summarize it in two plain sentences before turning the page.',
    updatedAt: Date.now() - 1000 * 60 * 35,
  },
  {
    id: 'n2',
    title: 'Quiet Session Intentions',
    content:
      'Finish outlining the research summary, verify the bibliography notes, and close the desk early enough for an unhurried walk.',
    updatedAt: Date.now() - 1000 * 60 * 60 * 5,
  },
];

export const DEFAULT_STATE: MindSpaceState = {
  mood: 'calm',
  sounds: {
    rain: 28,
    lofi: 0,
    cafe: 15,
  },
  habits: DEFAULT_HABITS,
  notes: DEFAULT_NOTES,
  activeNoteId: DEFAULT_NOTES[0].id,
  focusMinutes: 25,
  completedSessions: 2,
  focusMusic: {
    track: 'piano',
    volume: 55,
    playing: false,
    autoPlay: true,
  },
  settings: {
    nightMode: false,
    customCursor: true,
    muted: false,
    breeze: 60,
    chimeOnComplete: true,
  },
};

export const STORAGE_KEY = 'mindspace.sanctuary.v1';

export function loadMindSpaceState(): MindSpaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<MindSpaceState>;

    const habits =
      Array.isArray(parsed.habits) && parsed.habits.length === 5
        ? parsed.habits.map((h, i) => ({
            id: typeof h?.id === 'string' ? h.id : DEFAULT_HABITS[i].id,
            label: typeof h?.label === 'string' ? h.label : DEFAULT_HABITS[i].label,
            completed: Boolean(h?.completed),
          }))
        : DEFAULT_HABITS;

    const notes =
      Array.isArray(parsed.notes) && parsed.notes.length > 0
        ? parsed.notes
            .filter((n) => n && typeof n.id === 'string')
            .map((n) => ({
              id: n.id,
              title: typeof n.title === 'string' ? n.title : 'Untitled note',
              content: typeof n.content === 'string' ? n.content : '',
              updatedAt: typeof n.updatedAt === 'number' ? n.updatedAt : Date.now(),
            }))
        : DEFAULT_NOTES;

    const activeNoteId = notes.some((n) => n.id === parsed.activeNoteId)
      ? (parsed.activeNoteId as string)
      : notes[0].id;

    const moodValid = MOOD_OPTIONS.some((m) => m.id === parsed.mood);

    const validTracks: FocusMusicTrack[] = ['off', 'piano', 'pad', 'chimes'];
    const savedTrack = parsed.focusMusic?.track;
    const focusTrack: FocusMusicTrack =
      savedTrack && validTracks.includes(savedTrack) ? savedTrack : DEFAULT_STATE.focusMusic.track;

    return {
      mood: moodValid ? (parsed.mood as MoodId) : DEFAULT_STATE.mood,
      sounds: {
        rain: clampNumber(parsed.sounds?.rain, 0, 100, DEFAULT_STATE.sounds.rain),
        lofi: clampNumber(parsed.sounds?.lofi, 0, 100, DEFAULT_STATE.sounds.lofi),
        cafe: clampNumber(parsed.sounds?.cafe, 0, 100, DEFAULT_STATE.sounds.cafe),
      },
      habits,
      notes,
      activeNoteId,
      focusMinutes: clampNumber(parsed.focusMinutes, 1, 120, DEFAULT_STATE.focusMinutes),
      completedSessions: clampNumber(parsed.completedSessions, 0, 9999, DEFAULT_STATE.completedSessions),
      focusMusic: {
        track: focusTrack,
        volume: clampNumber(parsed.focusMusic?.volume, 0, 100, DEFAULT_STATE.focusMusic.volume),
        playing: false, // respect browser autoplay policy on fresh load
        autoPlay:
          typeof parsed.focusMusic?.autoPlay === 'boolean'
            ? parsed.focusMusic.autoPlay
            : DEFAULT_STATE.focusMusic.autoPlay,
      },
      settings: {
        nightMode: Boolean(parsed.settings?.nightMode),
        customCursor:
          typeof parsed.settings?.customCursor === 'boolean'
            ? parsed.settings.customCursor
            : DEFAULT_STATE.settings.customCursor,
        muted: Boolean(parsed.settings?.muted),
        breeze: clampNumber(parsed.settings?.breeze, 0, 100, DEFAULT_STATE.settings.breeze),
        chimeOnComplete:
          typeof parsed.settings?.chimeOnComplete === 'boolean'
            ? parsed.settings.chimeOnComplete
            : DEFAULT_STATE.settings.chimeOnComplete,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveMindSpaceState(state: MindSpaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing failures silently
  }
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
