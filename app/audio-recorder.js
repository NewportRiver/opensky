// Audio Recording Module for Skydive-like functionality
// Captures microphone audio and streams to AI for speech recognition

const { ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

class AudioRecorder {
  constructor() {
    this.isRecording = false;
    this.recorder = null;
    this.audioChunks = [];
    this.startTime = null;
    this.sampleRate = 16000; // Standard for speech recognition (16kHz)
    this.channels = 1; // Mono
    
    // Try to load decibri for native audio capture
    try {
      const decibriModule = require('decibri');
      // Use named export: Microphone
      this.Microphone = decibriModule.Microphone;
      console.log('[AudioRecorder] decibri native audio library loaded');
    } catch (error) {
      console.warn('[AudioRecorder] decibri not available:', error.message);
      this.Microphone = null;
    }
  }

  /**
   * Start recording from microphone using decibri
   */
  async start() {
    if (this.isRecording) return;

    try {
      console.log('[AudioRecorder] Starting microphone recording...');
      
      // Create new recorder instance with decibri Microphone
      this.recorder = new this.Microphone({
        sampleRate: this.sampleRate,
        channels: this.channels,
        framesPerBuffer: 1600, // 100ms chunks at 16kHz
      });

      this.audioChunks = [];
      this.startTime = Date.now();
      this.isRecording = true;

      // Listen for audio data chunks
      this.recorder.on('data', (chunk) => {
        if (!this.isRecording) return;
        
        // Store the PCM chunk
        this.audioChunks.push(chunk);
        
        // Calculate volume level for visualization
        const samples = new Int16Array(chunk.buffer, chunk.byteOffset, chunk.length / 2);
        let sum = 0;
        for (const sample of samples) {
          sum += sample * sample;
        }
        const rms = Math.sqrt(sum / samples.length);
        const db = 20 * Math.log10(rms / 32768);
        
        // Send volume level to renderer for waveform visualization
        if (this.window && !this.window.isDestroyed()) {
          this.window.webContents.send('audio-volume', {
            level: db,
            timestamp: Date.now(),
          });
        }
      });

      // Handle errors
      this.recorder.on('error', (err) => {
        console.error('[AudioRecorder] Recording error:', err);
        this.isRecording = false;
      });

      console.log('[AudioRecorder] Recording started successfully');
      
    } catch (error) {
      console.error('[AudioRecorder] Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording and return captured audio data
   */
  async stop() {
    if (!this.isRecording || !this.recorder) return null;

    this.isRecording = false;
    
    // Stop the recorder
    this.recorder.stop();
    
    // Combine all chunks into single buffer
    const totalLength = this.audioChunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const combinedBuffer = Buffer.concat(this.audioChunks);
    
    // Calculate duration
    const duration = Date.now() - this.startTime;
    
    console.log(`[AudioRecorder] Recording stopped: ${this.audioChunks.length} chunks, ${duration}ms, ${combinedBuffer.length} bytes`);
    
    // Return audio data structure
    const audioData = {
      buffer: combinedBuffer,
      samples: this.audioChunks.length * 1600, // Approximate sample count
      duration: duration,
      format: 'pcm16',
      sampleRate: this.sampleRate,
      channels: this.channels,
      byteLength: combinedBuffer.length,
    };
    
    // Clean up
    this.recorder = null;
    this.audioChunks = [];
    this.startTime = null;
    
    return audioData;
  }

  /**
   * Get current recording status
   */
  getStatus() {
    return {
      isRecording: this.isRecording,
      chunksRecorded: this.audioChunks.length,
      startTime: this.startTime || null,
      duration: this.startTime ? Date.now() - this.startTime : 0,
      totalBytes: this.audioChunks.reduce((sum, chunk) => sum + chunk.length, 0),
    };
  }

  /**
   * Save recorded audio to WAV file
   */
  async saveToWav(audioData, filePath) {
    // Create WAV header + PCM data
    const header = this.createWavHeader(audioData);
    const wavBuffer = Buffer.concat([header, audioData.buffer]);
    
    fs.writeFileSync(filePath, wavBuffer);
    
    console.log(`[AudioRecorder] Saved WAV file: ${filePath}`);
    
    return {
      success: true,
      path: filePath,
      size: wavBuffer.length,
    };
  }

  /**
   * Create WAV file header for PCM data
   */
  createWavHeader(audioData) {
    const sampleRate = audioData.sampleRate;
    const channels = audioData.channels;
    const bitsPerSample = 16;
    const byteRate = sampleRate * channels * (bitsPerSample / 8);
    const blockAlign = channels * (bitsPerSample / 8);
    const dataSize = audioData.byteLength;
    
    const header = Buffer.alloc(44);
    
    // RIFF chunk descriptor
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + dataSize, 4);
    header.write('WAVE', 8);
    
    // fmt sub-chunk
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
    header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
    header.writeUInt16LE(channels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    
    // data sub-chunk
    header.write('data', 36);
    header.writeUInt32LE(dataSize, 40);
    
    return header;
  }

  /**
   * Check if audio recording is available on this system
   */
  static async isAvailable() {
    // Check if decibri is available
    try {
      const decibriModule = require('decibri');
      // Verify Microphone export exists
      return !!decibriModule.Microphone;
    } catch (error) {
      console.error('[AudioRecorder] Availability check failed:', error.message);
      return false;
    }
  }
}

// Singleton instance
let audioRecorder = null;

/**
 * Get or create the audio recorder instance
 */
function getAudioRecorder() {
  if (!audioRecorder) {
    audioRecorder = new AudioRecorder();
  }
  return audioRecorder;
}

module.exports = { getAudioRecorder, AudioRecorder };