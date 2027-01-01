// Procedural Web Audio API sound engine for Twin Current.
// Zero dependencies, zero external assets, SSR-safe.

let audioCtx = null
let masterBus = null
let noiseBuffer = null
let reverbNode = null
let lastHoverTs = 0

function getEngine() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null

  if (!audioCtx) {
    audioCtx = new Ctx()

    // Master chain: dynamics compressor -> gentle ceiling gain -> destination
    const compressor = audioCtx.createDynamicsCompressor()
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime)
    compressor.knee.setValueAtTime(18, audioCtx.currentTime)
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime)
    compressor.attack.setValueAtTime(0.005, audioCtx.currentTime)
    compressor.release.setValueAtTime(0.16, audioCtx.currentTime)

    masterBus = audioCtx.createGain()
    masterBus.gain.setValueAtTime(0.85, audioCtx.currentTime)
    masterBus.connect(compressor)
    compressor.connect(audioCtx.destination)

    // Reusable 1s white noise buffer for mechanical clicks & magnetic whooshes
    const sampleRate = audioCtx.sampleRate
    noiseBuffer = audioCtx.createBuffer(1, sampleRate, sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < sampleRate; i++) {
      data[i] = Math.random() * 2 - 1
    }

    // Subtle procedural room impulse response for airy indie-game polish
    try {
      const irLen = Math.floor(sampleRate * 0.42)
      const ir = audioCtx.createBuffer(2, irLen, sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        const chData = ir.getChannelData(ch)
        for (let i = 0; i < irLen; i++) {
          const decay = Math.pow(1 - i / irLen, 3.2)
          chData[i] = (Math.random() * 2 - 1) * decay
        }
      }
      const convolver = audioCtx.createConvolver()
      convolver.buffer = ir
      const wet = audioCtx.createGain()
      wet.gain.setValueAtTime(0.18, audioCtx.currentTime)
      convolver.connect(wet)
      wet.connect(masterBus)
      reverbNode = convolver
    } catch {
      reverbNode = null
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return { ctx: audioCtx, out: masterBus, reverb: reverbNode, noise: noiseBuffer }
}

function connectOut(eng, node, wetAmount = 0) {
  node.connect(eng.out)
  if (eng.reverb && wetAmount > 0) {
    const send = eng.ctx.createGain()
    send.gain.setValueAtTime(wetAmount, eng.ctx.currentTime)
    node.connect(send)
    send.connect(eng.reverb)
  }
}

function tone(eng, opts) {
  const {
    freq,
    endFreq = freq,
    duration = 0.14,
    type = 'triangle',
    volume = 0.1,
    delay = 0,
    attack = 0.008,
    filterFreq = null,
    filterType = 'lowpass',
    detune = 0,
    wet = 0.25,
  } = opts

  const now = eng.ctx.currentTime + delay
  const osc = eng.ctx.createOscillator()
  const gain = eng.ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (detune) osc.detune.setValueAtTime(detune, now)
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  let tail = osc
  if (filterFreq) {
    const filter = eng.ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.setValueAtTime(filterFreq, now)
    filter.Q.setValueAtTime(1.6, now)
    osc.connect(filter)
    tail = filter
  }
  tail.connect(gain)
  connectOut(eng, gain, wet)

  osc.start(now)
  osc.stop(now + duration + 0.03)
}

function noiseBurst(eng, opts) {
  const {
    duration = 0.08,
    freq = 1200,
    endFreq = freq,
    q = 2.0,
    type = 'bandpass',
    volume = 0.07,
    delay = 0,
    wet = 0.12,
  } = opts

  const now = eng.ctx.currentTime + delay
  const src = eng.ctx.createBufferSource()
  src.buffer = eng.noise

  const filter = eng.ctx.createBiquadFilter()
  filter.type = type
  filter.Q.setValueAtTime(q, now)
  filter.frequency.setValueAtTime(freq, now)
  if (endFreq !== freq) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration)
  }

  const gain = eng.ctx.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.01, duration * 0.25))
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  src.connect(filter)
  filter.connect(gain)
  connectOut(eng, gain, wet)

  src.start(now)
  src.stop(now + duration + 0.03)
}

// Tactile mechanical slide tick shared by valid moves
function playSlideBase(eng) {
  noiseBurst(eng, { duration: 0.045, freq: 950, endFreq: 2100, q: 1.8, volume: 0.055, wet: 0.05 })
  tone(eng, { freq: 185, endFreq: 96, duration: 0.095, type: 'sine', volume: 0.14, attack: 0.004, wet: 0.05 })
}

function playGainChime(eng, magnitude) {
  const level = Math.min(3, Math.max(1, magnitude))
  if (level === 1) {
    tone(eng, { freq: 523.25, duration: 0.22, type: 'triangle', volume: 0.11, delay: 0.02, wet: 0.35 })
    tone(eng, { freq: 659.25, duration: 0.26, type: 'sine', volume: 0.09, delay: 0.075, wet: 0.4 })
  } else if (level === 2) {
    const notes = [523.25, 659.25, 783.99]
    notes.forEach((f, i) => {
      tone(eng, { freq: f, duration: 0.26, type: 'triangle', volume: 0.1, delay: 0.015 + i * 0.048, wet: 0.42 })
    })
    tone(eng, { freq: 1567.98, duration: 0.3, type: 'sine', volume: 0.04, delay: 0.11, wet: 0.5 })
  } else {
    // Rich +3/+ energy crystal chord
    const notes = [587.33, 739.99, 880.0, 1174.66]
    notes.forEach((f, i) => {
      tone(eng, { freq: f, duration: 0.36, type: i < 2 ? 'triangle' : 'sine', volume: 0.095, delay: 0.01 + i * 0.042, wet: 0.5 })
    })
    noiseBurst(eng, { duration: 0.14, freq: 3800, endFreq: 6800, q: 3.5, type: 'highpass', volume: 0.02, delay: 0.06, wet: 0.5 })
  }
}

function playLossDrain(eng, magnitude) {
  const level = Math.min(3, Math.max(1, magnitude))
  const startFreq = level >= 3 ? 280 : level === 2 ? 310 : 340
  const endFreq = level >= 3 ? 98 : level === 2 ? 128 : 165
  tone(eng, {
    freq: startFreq,
    endFreq,
    duration: 0.18 + level * 0.04,
    type: 'sawtooth',
    filterFreq: 760,
    volume: 0.075 + level * 0.01,
    delay: 0.02,
    wet: 0.2,
  })
  tone(eng, {
    freq: startFreq * 0.5,
    endFreq: endFreq * 0.7,
    duration: 0.2,
    type: 'triangle',
    volume: 0.09,
    delay: 0.02,
    wet: 0.12,
  })
  if (level >= 2) {
    noiseBurst(eng, { duration: 0.1, freq: 620, endFreq: 240, q: 2.5, volume: 0.045, delay: 0.025, wet: 0.15 })
  }
}

function playExitLatch(eng) {
  // Warm magnetic lock-in snap + fifth chime
  noiseBurst(eng, { duration: 0.04, freq: 2400, endFreq: 900, q: 3.2, volume: 0.06, delay: 0.09, wet: 0.15 })
  tone(eng, { freq: 440, duration: 0.34, type: 'triangle', volume: 0.09, delay: 0.09, wet: 0.45 })
  tone(eng, { freq: 659.25, duration: 0.4, type: 'sine', volume: 0.085, delay: 0.12, wet: 0.55 })
  tone(eng, { freq: 880, duration: 0.44, type: 'sine', volume: 0.055, delay: 0.16, wet: 0.6 })
}

function playSwap(eng, polarity) {
  const toPositive = polarity > 0
  // Magnetic coil relay snap
  noiseBurst(eng, { duration: 0.032, freq: 2200, endFreq: 3400, q: 2.5, volume: 0.05, wet: 0.08 })
  // Polarized coil sweep
  noiseBurst(eng, {
    duration: 0.22,
    freq: toPositive ? 500 : 1900,
    endFreq: toPositive ? 2600 : 420,
    q: 3.4,
    volume: 0.065,
    delay: 0.015,
    wet: 0.35,
  })
  const f1 = toPositive ? 260 : 520
  const f2 = toPositive ? 520 : 250
  tone(eng, { freq: f1, endFreq: f2, duration: 0.21, type: 'sawtooth', filterFreq: 1300, volume: 0.055, detune: -7, wet: 0.3 })
  tone(eng, { freq: f1 * 1.5, endFreq: f2 * 1.5, duration: 0.22, type: 'triangle', volume: 0.075, detune: 7, wet: 0.38 })
  tone(eng, { freq: toPositive ? 659.25 : 329.63, duration: 0.24, type: 'sine', volume: 0.08, delay: 0.14, wet: 0.45 })
}

function playBlocked(eng, kind) {
  if (kind === 'gate') {
    // Metallic polarity deflection buzz
    tone(eng, { freq: 215, endFreq: 185, duration: 0.11, type: 'square', filterFreq: 880, volume: 0.055, wet: 0.18 })
    tone(eng, { freq: 288, endFreq: 245, duration: 0.12, type: 'sawtooth', filterFreq: 960, volume: 0.045, delay: 0.015, wet: 0.2 })
    noiseBurst(eng, { duration: 0.06, freq: 1800, endFreq: 1100, q: 4.5, volume: 0.05, wet: 0.2 })
  } else if (kind === 'tether') {
    // Elastic tether tension twang
    tone(eng, { freq: 340, endFreq: 210, duration: 0.15, type: 'triangle', volume: 0.11, wet: 0.22 })
    tone(eng, { freq: 260, endFreq: 390, duration: 0.09, type: 'sine', volume: 0.07, delay: 0.05, wet: 0.22 })
  } else if (kind === 'energy') {
    // Low power double blip
    tone(eng, { freq: 240, endFreq: 160, duration: 0.09, type: 'triangle', volume: 0.09, wet: 0.12 })
    tone(eng, { freq: 190, endFreq: 120, duration: 0.12, type: 'triangle', volume: 0.09, delay: 0.095, wet: 0.12 })
  } else {
    // Damped solid wall / opponent bump
    noiseBurst(eng, { duration: 0.055, freq: 320, endFreq: 120, q: 1.2, type: 'lowpass', volume: 0.1, wet: 0.08 })
    tone(eng, { freq: 135, endFreq: 68, duration: 0.11, type: 'sine', volume: 0.16, attack: 0.003, wet: 0.05 })
  }
}

function playWinFanfare(eng) {
  const chord = [
    { f: 523.25, t: 0.0, d: 0.24 },
    { f: 659.25, t: 0.09, d: 0.26 },
    { f: 783.99, t: 0.18, d: 0.28 },
    { f: 1046.5, t: 0.29, d: 0.65 },
  ]
  chord.forEach(({ f, t, d }) => {
    tone(eng, { freq: f, duration: d, type: 'triangle', volume: 0.11, delay: t, wet: 0.55 })
    tone(eng, { freq: f * 2, duration: d * 0.85, type: 'sine', volume: 0.04, delay: t + 0.01, wet: 0.6 })
  })
  // Warm bass foundation under final chord
  tone(eng, { freq: 130.81, duration: 0.72, type: 'triangle', volume: 0.12, delay: 0.29, wet: 0.3 })
  tone(eng, { freq: 261.63, duration: 0.68, type: 'sine', volume: 0.09, delay: 0.29, wet: 0.45 })
  tone(eng, { freq: 659.25, duration: 0.62, type: 'sine', volume: 0.075, delay: 0.3, wet: 0.55 })
  tone(eng, { freq: 783.99, duration: 0.62, type: 'sine', volume: 0.07, delay: 0.31, wet: 0.55 })
  noiseBurst(eng, { duration: 0.22, freq: 3600, endFreq: 7600, q: 2.5, type: 'highpass', volume: 0.022, delay: 0.28, wet: 0.65 })
}

function playDraw(eng) {
  tone(eng, { freq: 392.0, duration: 0.32, type: 'triangle', volume: 0.095, wet: 0.4 })
  tone(eng, { freq: 311.13, duration: 0.34, type: 'triangle', volume: 0.085, delay: 0.16, wet: 0.42 })
  tone(eng, { freq: 261.63, duration: 0.48, type: 'sine', volume: 0.09, delay: 0.34, wet: 0.5 })
}

export function playSound(event, enabled = true, extra = null) {
  if (!enabled || !event) return
  try {
    const eng = getEngine()
    if (!eng) return

    if (event.outcome === 'draw') {
      playDraw(eng)
      return
    }
    if (event.type === 'win') {
      playSlideBase(eng)
      playWinFanfare(eng)
      return
    }
    if (event.type === 'move') {
      playSlideBase(eng)
      if (event.delta > 0) playGainChime(eng, event.delta)
      else if (event.delta < 0) playLossDrain(eng, Math.abs(event.delta))
      if (extra?.enteredExit) playExitLatch(eng)
      return
    }
    if (event.type === 'swap') {
      playSwap(eng, event.polarity ?? 1)
      return
    }
    if (event.type === 'warn') {
      playBlocked(eng, event.kind)
      return
    }
    if (event.type === 'pass') {
      noiseBurst(eng, { duration: 0.14, freq: 1100, endFreq: 420, q: 2.2, volume: 0.05, wet: 0.25 })
      tone(eng, { freq: 320, endFreq: 245, duration: 0.14, type: 'sine', volume: 0.065, wet: 0.25 })
      return
    }
    if (event.type === 'undo') {
      tone(eng, { freq: 580, endFreq: 290, duration: 0.13, type: 'triangle', volume: 0.085, wet: 0.2 })
      noiseBurst(eng, { duration: 0.05, freq: 1900, endFreq: 700, q: 2.4, volume: 0.035, wet: 0.12 })
    }
  } catch {
    // Gracefully ignore audio errors on restricted environments
  }
}

export function playUiSound(kind = 'click', enabled = true) {
  if (!enabled) return
  try {
    const eng = getEngine()
    if (!eng) return

    if (kind === 'hover') {
      const now = performance.now()
      if (now - lastHoverTs < 65) return
      lastHoverTs = now
      tone(eng, { freq: 860, endFreq: 1020, duration: 0.035, type: 'sine', volume: 0.025, attack: 0.003, wet: 0.08 })
      return
    }
    if (kind === 'reset') {
      noiseBurst(eng, { duration: 0.09, freq: 800, endFreq: 2600, q: 2.0, volume: 0.045, wet: 0.2 })
      tone(eng, { freq: 392, endFreq: 523.25, duration: 0.14, type: 'triangle', volume: 0.075, wet: 0.25 })
      return
    }
    // Crisp soft tactile click for toggles/arena switch
    tone(eng, { freq: 620, endFreq: 480, duration: 0.045, type: 'triangle', volume: 0.05, attack: 0.003, wet: 0.1 })
  } catch {
    // Ignore audio errors
  }
}
