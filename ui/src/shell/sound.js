let audioCtx = null

function getContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function tone(ctx, freq, endFreq, duration, type = 'triangle', volume = 0.08, delay = 0) {
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration)
  }
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playSound(event, enabled = true) {
  if (!enabled || !event) return
  try {
    const ctx = getContext()
    if (!ctx) return
    if (event.type === 'move') {
      if (event.delta > 0) {
        tone(ctx, 420, 620, 0.11, 'triangle', 0.08)
        tone(ctx, 640, 840, 0.12, 'sine', 0.06, 0.05)
      } else if (event.delta < 0) {
        tone(ctx, 300, 190, 0.14, 'triangle', 0.08)
      } else {
        tone(ctx, 360, 400, 0.09, 'sine', 0.06)
      }
    } else if (event.type === 'swap') {
      tone(ctx, 260, 520, 0.13, 'sawtooth', 0.045)
      tone(ctx, 520, 390, 0.11, 'sine', 0.06, 0.06)
    } else if (event.type === 'warn') {
      tone(ctx, 165, 110, 0.14, 'square', 0.045)
    } else if (event.type === 'pass') {
      tone(ctx, 310, 260, 0.1, 'sine', 0.05)
    } else if (event.type === 'undo') {
      tone(ctx, 480, 320, 0.1, 'triangle', 0.06)
    } else if (event.type === 'win') {
      const notes = [523.25, 659.25, 783.99, 1046.5]
      notes.forEach((f, i) => tone(ctx, f, f, 0.22, 'triangle', 0.08, i * 0.09))
    } else if (event.outcome === 'draw') {
      tone(ctx, 349.23, 329.63, 0.25, 'triangle', 0.07)
      tone(ctx, 293.66, 261.63, 0.3, 'triangle', 0.07, 0.14)
    }
  } catch {
    // Gracefully ignore audio errors on restricted environments
  }
}
