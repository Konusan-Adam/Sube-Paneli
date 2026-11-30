let paylasimliAudioContext: AudioContext | null = null;

export const sesMotorunuBaslat = () => {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!paylasimliAudioContext && AudioContextClass) {
      paylasimliAudioContext = new AudioContextClass();
    }
    if (paylasimliAudioContext && paylasimliAudioContext.state === 'suspended') {
      paylasimliAudioContext.resume();
    }
  } catch {}
};

if (typeof window !== 'undefined') {
  window.addEventListener('click', sesMotorunuBaslat, { once: false });
  window.addEventListener('keydown', sesMotorunuBaslat, { once: false });
  window.addEventListener('touchstart', sesMotorunuBaslat, { once: false });
}

export const patronZilSesiCal = () => {
  if (typeof window === 'undefined') return;
  try {
    sesMotorunuBaslat();
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = paylasimliAudioContext || (AudioContextClass ? new AudioContextClass() : null);
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const t = ctx.currentTime;
    const tonCal = (tip: OscillatorType, frekans: number, basla: number, bitir: number, kazancDeger: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tip;
      osc.frequency.setValueAtTime(frekans, basla);
      gain.gain.setValueAtTime(kazancDeger, basla);
      gain.gain.exponentialRampToValueAtTime(0.001, bitir);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(basla);
      osc.stop(bitir);
    };
    tonCal('triangle', 1046.5, t, t + 0.35, 0.25);
    tonCal('sine', 1318.5, t + 0.12, t + 0.6, 0.3);
  } catch (err) {
    console.warn('Patron bildirim zil sesi uyarısı:', err);
  }
};
