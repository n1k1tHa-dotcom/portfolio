/**
 * A generated warp drone, so the site ships no audio files. Nothing is created
 * until the visitor asks for sound, which keeps autoplay policies happy.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let nodes: OscillatorNode[] = []
let noise: AudioBufferSourceNode | null = null

export function soundOn(): boolean {
  return Boolean(ctx && ctx.state === 'running')
}

export function startSound() {
  if (!ctx) {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    ctx = new AudioCtor()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 480
    filter.Q.value = 6
    filter.connect(master)

    const freqs = [42, 56.5, 84]
    nodes = freqs.map((freq, index) => {
      const osc = ctx!.createOscillator()
      osc.type = index === 2 ? 'triangle' : 'sine'
      osc.frequency.value = freq
      const gain = ctx!.createGain()
      gain.gain.value = index === 2 ? 0.12 : 0.34
      osc.connect(gain).connect(filter)
      osc.start()
      return osc
    })

    // airy hiss
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.35
    noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true
    const noiseGain = ctx.createGain()
    noiseGain.gain.value = 0.05
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.value = 900
    noise.connect(noiseFilter).connect(noiseGain).connect(master)
    noise.start()
  }

  void ctx.resume()
  master?.gain.cancelScheduledValues(ctx.currentTime)
  master?.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 1.4)
}

export function stopSound() {
  if (!ctx || !master) return
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5)
}

export function disposeSound() {
  nodes.forEach((node) => node.stop())
  nodes = []
  noise?.stop()
  noise = null
  void ctx?.close()
  ctx = null
  master = null
}
