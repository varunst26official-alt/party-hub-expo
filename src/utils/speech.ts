import * as Speech from 'expo-speech';

let cachedVoices: Speech.Voice[] | null = null;
const MALE_VOICE_HINTS = [
  'male',
  'man',
  'ene',
  'end',
  'tpf',
  'iol',
  'gbd',
  'rjs',
  'tad',
  'taf',
  'daniel',
  'alex',
  'rishi',
  'aaron',
  'matt',
  'mark',
  'james',
  'george',
  'david',
  'christopher',
  'fred',
  'guy',
];
const FEMALE_VOICE_HINTS = [
  'female',
  'woman',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'veena',
  'zira',
  'susan',
  'ava',
  'serena',
];

async function pickDeepMaleVoice(lang: 'en' | 'ta'): Promise<string | undefined> {
  try {
    if (!cachedVoices) {
      cachedVoices = await Speech.getAvailableVoicesAsync();
    }
    const prefix = lang === 'ta' ? 'ta' : 'en';
    const matching = cachedVoices.filter((v) => v.language?.toLowerCase().startsWith(prefix));
    const male = matching.find((v) => {
      const id = `${v.identifier ?? ''} ${v.name ?? ''}`.toLowerCase();
      const isFemale = FEMALE_VOICE_HINTS.some((hint) => id.includes(hint));
      return !isFemale && MALE_VOICE_HINTS.some((hint) => id.includes(hint));
    });
    if (male) return male.identifier;
    return matching.find((v) => {
      const id = `${v.identifier ?? ''} ${v.name ?? ''}`.toLowerCase();
      return !FEMALE_VOICE_HINTS.some((hint) => id.includes(hint));
    })?.identifier;
  } catch {
    return undefined;
  }
}

export function stopNarration(): void {
  void Speech.stop().catch(() => {});
}

export function speakBeat(
  text: string,
  lang: 'en' | 'ta',
  enabled: boolean,
  options?: { rate?: number; pitch?: number; onDone?: () => void }
): () => void {
  let finished = false;
  let cancelled = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      options?.onDone?.();
    }
  };

  if (!enabled) {
    const t = setTimeout(finish, Math.max(1500, text.length * 42));
    return () => clearTimeout(t);
  }

  const fallback = setTimeout(finish, Math.max(2600, text.length * 95));
  const deepPitch = Math.max(0.52, Math.min(0.62, (options?.pitch ?? 0.72) - 0.14));

  void pickDeepMaleVoice(lang).then((voiceId) => {
    if (cancelled || finished) return;
    try {
      Speech.speak(text, {
        language: lang === 'ta' ? 'ta-IN' : 'en-US',
        voice: voiceId,
        rate: options?.rate ?? 0.82,
        pitch: deepPitch,
        volume: 1,
        onDone: () => {
          clearTimeout(fallback);
          finish();
        },
        onError: () => {
          clearTimeout(fallback);
          finish();
        },
        onStopped: () => {
          clearTimeout(fallback);
        },
      });
    } catch {
      clearTimeout(fallback);
      finish();
    }
  });

  return () => {
    cancelled = true;
    clearTimeout(fallback);
    stopNarration();
  };
}
