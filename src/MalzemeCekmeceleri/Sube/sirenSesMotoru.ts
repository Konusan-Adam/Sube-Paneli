let sesMotoru: AudioContext | null = null;
let aktifKazanc: GainNode | null = null;
let aktifOsilatorler: OscillatorNode[] = [];

export function sesMotorunuAl(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sesMotoru) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) sesMotoru = new Ctx();
  }
  if (sesMotoru && sesMotoru.state === 'suspended') sesMotoru.resume().catch(() => {});
  return sesMotoru;
}

export function tekDalgaYedekCal(sesSeviyesi: number): void {
  const ctx = sesMotorunuAl();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const kazanc = ctx.createGain();
    aktifKazanc = kazanc;
    aktifOsilatorler = [o1, o2];
    [o1, o2].forEach((osc, idx) => {
      const f = idx * 8;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(450 + f, t);
      osc.frequency.linearRampToValueAtTime(920 + f, t + 0.45);
      osc.frequency.linearRampToValueAtTime(520 + f, t + 0.95);
      osc.frequency.linearRampToValueAtTime(960 + f, t + 1.45);
      osc.frequency.linearRampToValueAtTime(400 + f, t + 1.95);
      osc.connect(kazanc);
    });
    const tepe = Math.max(0.08, Math.min(0.6, sesSeviyesi * 0.45));
    kazanc.gain.setValueAtTime(0.01, t);
    kazanc.gain.linearRampToValueAtTime(tepe, t + 0.1);
    kazanc.gain.setValueAtTime(tepe, t + 1.6);
    kazanc.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
    kazanc.connect(ctx.destination);
    o1.start(t); o2.start(t); o1.stop(t + 2.0); o2.stop(t + 2.0);
  } catch (err) { console.warn('Siren dalgası çalınamadı:', err); }
}

export function sesDalgaDurdur(): void {
  if (aktifKazanc && sesMotoru) {
    try {
      aktifKazanc.gain.cancelScheduledValues(sesMotoru.currentTime);
      aktifKazanc.gain.setValueAtTime(0.0001, sesMotoru.currentTime);
    } catch {}
  }
  aktifOsilatorler.forEach((o) => { try { o.stop(); } catch {} });
  aktifOsilatorler = [];
  aktifKazanc = null;
}
