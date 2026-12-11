export type PastelTone =
  | 'sky'
  | 'mint'
  | 'lavender'
  | 'peach'
  | 'rose'
  | 'butter'
  | 'teal'
  | 'periwinkle'
  | 'lilac'
  | 'sage';

export interface PastelButtonToken {
  tone: PastelTone;
  /** Default resting soft pastel button classes */
  idle: string;
  /** Emphasized / active / selected soft pastel button classes */
  active: string;
  /** Icon color matching the pastel hue */
  icon: string;
}

export const PASTEL_BUTTON_STYLES: Record<PastelTone, PastelButtonToken> = {
  sky: {
    tone: 'sky',
    idle: 'border border-sky-200 bg-sky-100/80 text-sky-900 hover:bg-sky-200/80 hover:border-sky-300 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/70',
    active: 'border border-sky-400 bg-sky-200 text-sky-950 shadow-xs ring-2 ring-sky-300/50 dark:border-sky-500 dark:bg-sky-900/90 dark:text-sky-100',
    icon: 'text-sky-700 dark:text-sky-300',
  },
  mint: {
    tone: 'mint',
    idle: 'border border-emerald-200 bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80 hover:border-emerald-300 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/70',
    active: 'border border-emerald-400 bg-emerald-200 text-emerald-950 shadow-xs ring-2 ring-emerald-300/50 dark:border-emerald-500 dark:bg-emerald-900/90 dark:text-emerald-100',
    icon: 'text-emerald-700 dark:text-emerald-300',
  },
  lavender: {
    tone: 'lavender',
    idle: 'border border-violet-200 bg-violet-100/80 text-violet-900 hover:bg-violet-200/80 hover:border-violet-300 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-200 dark:hover:bg-violet-900/70',
    active: 'border border-violet-400 bg-violet-200 text-violet-950 shadow-xs ring-2 ring-violet-300/50 dark:border-violet-500 dark:bg-violet-900/90 dark:text-violet-100',
    icon: 'text-violet-700 dark:text-violet-300',
  },
  peach: {
    tone: 'peach',
    idle: 'border border-orange-200 bg-orange-100/80 text-orange-900 hover:bg-orange-200/80 hover:border-orange-300 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-200 dark:hover:bg-orange-900/70',
    active: 'border border-orange-400 bg-orange-200 text-orange-950 shadow-xs ring-2 ring-orange-300/50 dark:border-orange-500 dark:bg-orange-900/90 dark:text-orange-100',
    icon: 'text-orange-700 dark:text-orange-300',
  },
  rose: {
    tone: 'rose',
    idle: 'border border-rose-200 bg-rose-100/80 text-rose-900 hover:bg-rose-200/80 hover:border-rose-300 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-900/70',
    active: 'border border-rose-400 bg-rose-200 text-rose-950 shadow-xs ring-2 ring-rose-300/50 dark:border-rose-500 dark:bg-rose-900/90 dark:text-rose-100',
    icon: 'text-rose-700 dark:text-rose-300',
  },
  butter: {
    tone: 'butter',
    idle: 'border border-amber-200 bg-amber-100/80 text-amber-900 hover:bg-amber-200/80 hover:border-amber-300 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/70',
    active: 'border border-amber-400 bg-amber-200 text-amber-950 shadow-xs ring-2 ring-amber-300/50 dark:border-amber-500 dark:bg-amber-900/90 dark:text-amber-100',
    icon: 'text-amber-700 dark:text-amber-300',
  },
  teal: {
    tone: 'teal',
    idle: 'border border-teal-200 bg-teal-100/80 text-teal-900 hover:bg-teal-200/80 hover:border-teal-300 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900/70',
    active: 'border border-teal-400 bg-teal-200 text-teal-950 shadow-xs ring-2 ring-teal-300/50 dark:border-teal-500 dark:bg-teal-900/90 dark:text-teal-100',
    icon: 'text-teal-700 dark:text-teal-300',
  },
  periwinkle: {
    tone: 'periwinkle',
    idle: 'border border-indigo-200 bg-indigo-100/80 text-indigo-900 hover:bg-indigo-200/80 hover:border-indigo-300 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900/70',
    active: 'border border-indigo-400 bg-indigo-200 text-indigo-950 shadow-xs ring-2 ring-indigo-300/50 dark:border-indigo-500 dark:bg-indigo-900/90 dark:text-indigo-100',
    icon: 'text-indigo-700 dark:text-indigo-300',
  },
  lilac: {
    tone: 'lilac',
    idle: 'border border-fuchsia-200 bg-fuchsia-100/80 text-fuchsia-900 hover:bg-fuchsia-200/80 hover:border-fuchsia-300 dark:border-fuchsia-800/70 dark:bg-fuchsia-950/60 dark:text-fuchsia-200 dark:hover:bg-fuchsia-900/70',
    active: 'border border-fuchsia-400 bg-fuchsia-200 text-fuchsia-950 shadow-xs ring-2 ring-fuchsia-300/50 dark:border-fuchsia-500 dark:bg-fuchsia-900/90 dark:text-fuchsia-100',
    icon: 'text-fuchsia-700 dark:text-fuchsia-300',
  },
  sage: {
    tone: 'sage',
    idle: 'border border-lime-200 bg-lime-100/80 text-lime-900 hover:bg-lime-200/80 hover:border-lime-300 dark:border-lime-800/70 dark:bg-lime-950/60 dark:text-lime-200 dark:hover:bg-lime-900/70',
    active: 'border border-lime-400 bg-lime-200 text-lime-950 shadow-xs ring-2 ring-lime-300/50 dark:border-lime-500 dark:bg-lime-900/90 dark:text-lime-100',
    icon: 'text-lime-700 dark:text-lime-300',
  },
};

export const PASTEL_TONE_ORDER: PastelTone[] = [
  'sky',
  'mint',
  'lavender',
  'peach',
  'rose',
  'butter',
  'teal',
  'periwinkle',
  'lilac',
  'sage',
];

export function getPastelButtonToken(index: number): PastelButtonToken {
  const safeIndex =
    ((index % PASTEL_TONE_ORDER.length) + PASTEL_TONE_ORDER.length) %
    PASTEL_TONE_ORDER.length;
  return PASTEL_BUTTON_STYLES[PASTEL_TONE_ORDER[safeIndex]];
}

export function getPastelButtonClass(
  toneOrIndex: PastelTone | number,
  isActive = false
): string {
  const token =
    typeof toneOrIndex === 'number'
      ? getPastelButtonToken(toneOrIndex)
      : PASTEL_BUTTON_STYLES[toneOrIndex];
  return isActive ? token.active : token.idle;
}
