/**
 * Ovoz effektlari — tashqi fayllarsiz, Web Audio API orqali generatsiya qilinadi.
 */
let ctx = null;

/** Bir nechta notani ketma-ket chalish */
function playNotes(notes, type = "sine") {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    let t = ctx.currentTime;
    for (const [freq, duration] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
      t += duration * 0.8;
    }
  } catch {
    // Brauzer ovozni qo'llab-quvvatlamasa — jim davom etamiz
  }
}

/** Tayyor signallar */
export const sounds = {
  correct: () => playNotes([[660, 0.12], [880, 0.18]]),
  wrong: () => playNotes([[220, 0.25]], "triangle"),
  tick: () => playNotes([[1200, 0.05]], "square"),
  finish: () => playNotes([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};
