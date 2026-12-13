import * as Speech from 'expo-speech';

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

  try {
    Speech.speak(text, {
      language: lang === 'ta' ? 'ta-IN' : 'en-US',
      rate: options?.rate ?? 0.85,
      pitch: options?.pitch ?? 0.78,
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

  return () => {
    clearTimeout(fallback);
    stopNarration();
  };
}
