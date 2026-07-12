import type { NoiseColour, SoundProgramme } from "./types";

interface ActiveAudio {
  context: AudioContext;
  master: GainNode;
  sources: AudioScheduledSourceNode[];
}

function noiseBuffer(context: AudioContext, colour: NoiseColour): AudioBuffer {
  const frames = context.sampleRate * 5;
  const buffer = context.createBuffer(2, frames, context.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let brown = 0;
    let pinkA = 0;
    let pinkB = 0;
    for (let index = 0; index < frames; index += 1) {
      const white = Math.random() * 2 - 1;
      if (colour === "brown") {
        brown = brown * 0.985 + white * 0.015;
        data[index] = brown * 3.1;
      } else if (colour === "pink") {
        pinkA = 0.997 * pinkA + 0.029 * white;
        pinkB = 0.985 * pinkB + 0.045 * white;
        data[index] = (pinkA + pinkB + white * 0.12) * 0.8;
      } else {
        data[index] = white * 0.65;
      }
    }
  }
  return buffer;
}

export class OfflineAudioEngine {
  private active: ActiveAudio | null = null;

  async start(programme: SoundProgramme, userVolume: number): Promise<void> {
    await this.stop();
    const context = new AudioContext({ latencyHint: "playback" });
    await context.resume();

    const master = context.createGain();
    const volume = Math.min(0.42, Math.max(0.03, userVolume));
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(volume, context.currentTime + 2.5);
    master.connect(context.destination);
    const sources: AudioScheduledSourceNode[] = [];

    if (programme.toneGain > 0) {
      const merger = context.createChannelMerger(2);
      const left = context.createOscillator();
      const right = context.createOscillator();
      const leftGain = context.createGain();
      const rightGain = context.createGain();
      const halfBeat = programme.beatHz / 2;
      left.type = "sine";
      right.type = "sine";
      left.frequency.value = programme.carrierHz - halfBeat;
      right.frequency.value = programme.carrierHz + halfBeat;
      leftGain.gain.value = programme.toneGain;
      rightGain.gain.value = programme.toneGain;
      left.connect(leftGain).connect(merger, 0, 0);
      right.connect(rightGain).connect(merger, 0, 1);
      merger.connect(master);
      left.start();
      right.start();
      sources.push(left, right);
    }

    if (programme.noiseGain > 0 && programme.noiseColour !== "none") {
      const noise = context.createBufferSource();
      const gain = context.createGain();
      const filter = context.createBiquadFilter();
      noise.buffer = noiseBuffer(context, programme.noiseColour);
      noise.loop = true;
      gain.gain.value = programme.noiseGain;
      filter.type = "lowpass";
      filter.frequency.value = programme.noiseColour === "white" ? 2600 : 1400;
      filter.Q.value = 0.25;
      noise.connect(filter).connect(gain).connect(master);
      noise.start();
      sources.push(noise);
    }

    this.active = { context, master, sources };
  }

  setVolume(value: number): void {
    if (!this.active) return;
    const volume = Math.min(0.42, Math.max(0.03, value));
    this.active.master.gain.setTargetAtTime(
      volume,
      this.active.context.currentTime,
      0.08,
    );
  }

  async stop(): Promise<void> {
    if (!this.active) return;
    const { context, master, sources } = this.active;
    this.active = null;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    for (const source of sources) {
      try {
        source.stop(now + 0.4);
      } catch {
        // The session boundary may already have stopped a source.
      }
    }
    await new Promise((resolve) => window.setTimeout(resolve, 430));
    await context.close();
  }
}

export async function playChannelTest(channel: "left" | "right", volume: number) {
  const context = new AudioContext();
  await context.resume();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const merger = context.createChannelMerger(2);
  oscillator.frequency.value = 330;
  gain.gain.value = Math.min(0.14, Math.max(0.015, volume * 0.3));
  oscillator.connect(gain).connect(merger, 0, channel === "left" ? 0 : 1);
  merger.connect(context.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.75);
  oscillator.stop(context.currentTime + 0.8);
  oscillator.addEventListener("ended", () => void context.close());
}
