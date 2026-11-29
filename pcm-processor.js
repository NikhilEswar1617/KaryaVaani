// public/pcm-processor.js
// W3C Standard AudioWorkletProcessor for KaryaVaani Real-Time Voice Assistant
// Captures browser microphone input, downsamples to 16,000 Hz, and converts to 16-bit Linear PCM chunks.

class PcmProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetSampleRate = 16000;
    this.bufferSize = 2048; // ~128ms chunks at 16kHz
    this.outputBuffer = new Int16Array(this.bufferSize);
    this.outputIndex = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) {
      return true;
    }

    const inputChannel = input[0];
    const sourceSampleRate = sampleRate; // Global AudioWorklet sampleRate (e.g. 48000 or 44100)
    const ratio = sourceSampleRate / this.targetSampleRate;

    // Resample down to 16kHz
    for (let i = 0; i < inputChannel.length; i += ratio) {
      const idx = Math.floor(i);
      const sample = Math.max(-1, Math.min(1, inputChannel[idx]));
      // Convert float [-1.0, 1.0] to 16-bit signed integer [-32768, 32767]
      this.outputBuffer[this.outputIndex++] = sample < 0 ? sample * 32768 : sample * 32767;

      if (this.outputIndex >= this.bufferSize) {
        // Send PCM buffer back to main thread
        this.port.postMessage(this.outputBuffer.slice(0, this.outputIndex).buffer);
        this.outputIndex = 0;
      }
    }

    return true;
  }
}

registerProcessor('pcm-processor', PcmProcessor);
