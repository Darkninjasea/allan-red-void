/** Interface sounds, made on the spot with an oscillator. Off until the visitor turns them on. */
let audio: AudioContext | null = null
export const sound = {
  on: false,
  toggle() { sound.on = !sound.on; if (sound.on) { audio ??= new AudioContext(); void audio.resume(); sound.play('open') } return sound.on },
  play(kind: 'tick' | 'open' | 'warp') {
    if (!sound.on || !audio) return
    const t = audio.currentTime
    if (kind === 'warp') {
      // Air rushing past: noise through a filter that opens and closes.
      const b = audio.createBuffer(1, audio.sampleRate * 0.9, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); n.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4
      f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.28); f.frequency.exponentialRampToValueAtTime(160, t + 0.88)
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.88)
      n.connect(f).connect(g).connect(audio.destination); n.start(t); return
    }
    for (const [f, at, len] of kind === 'tick' ? [[1650, 0, 0.045]] : [[520, 0, 0.09], [780, 0.07, 0.09], [1170, 0.14, 0.16]]) {
      const o = audio.createOscillator(), g = audio.createGain()
      o.type = 'triangle'; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * 1.12, t + at + len)
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.03 : 0.05, t + at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len)
      o.connect(g).connect(audio.destination); o.start(t + at); o.stop(t + at + len + 0.02)
    }
  },
}
