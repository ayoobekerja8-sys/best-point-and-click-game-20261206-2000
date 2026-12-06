// All the game's sound, synthesised with WebAudio and nothing else: a soft click on a choice, a
// bright chime when an object is taken, a gull's kraa when it takes the fish, a creak for the
// chest, a liquid pour, and the warm swell when the lantern catches. No audio files load. The
// context is created on the first real gesture (browsers require it), and a mute flag silences
// every voice while still allowing the game to play.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
    return ctx;
  }

  /** Resume a suspended context after a user gesture, quietly. */
  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  /** A short held tone with a soft attack and decay, at `freq`, through a gentle low-pass. */
  function tone(freq, start, duration, gain, type = 'sine') {
    const c = ensure();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const env = c.createGain();
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(filter);
    filter.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function now() {
    const c = ensure();
    return c ? c.currentTime : 0;
  }

  const VOICES = {
    click(t) {
      tone(620, t, 0.08, 0.12, 'triangle');
    },
    select(t) {
      tone(740, t, 0.09, 0.12, 'triangle');
      tone(1110, t + 0.02, 0.08, 0.06, 'sine');
    },
    pickup(t) {
      tone(880, t, 0.16, 0.14, 'sine');
      tone(1320, t + 0.08, 0.22, 0.1, 'sine');
      tone(1760, t + 0.16, 0.3, 0.06, 'sine');
    },
    unlock(t) {
      tone(220, t, 0.22, 0.16, 'sawtooth');
      tone(180, t + 0.1, 0.26, 0.1, 'triangle');
    },
    pour(t) {
      for (let i = 0; i < 4; i += 1) tone(300 + i * 40, t + i * 0.06, 0.12, 0.07, 'sine');
    },
    gull(t) {
      tone(900, t, 0.12, 0.12, 'square');
      tone(680, t + 0.1, 0.16, 0.1, 'square');
    },
    light(t) {
      // a warm swell: a low pedal under rising thirds, then a bright bloom
      tone(196, t, 1.4, 0.12, 'sine');
      tone(246.9, t + 0.08, 1.3, 0.1, 'sine');
      tone(311.1, t + 0.16, 1.2, 0.09, 'sine');
      tone(392, t + 0.24, 1.2, 0.08, 'sine');
      tone(587.3, t + 0.5, 0.9, 0.07, 'triangle');
      tone(784, t + 0.62, 0.8, 0.05, 'sine');
    },
  };

  function play(name) {
    const c = ensure();
    if (!c || muted) return;
    const voice = VOICES[name];
    if (!voice) return;
    voice(now());
  }

  return {
    unlock,
    play,
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      if (muted && ctx) master.gain.value = 0;
      else if (ctx) master.gain.value = 0.6;
      return muted;
    },
  };
}
