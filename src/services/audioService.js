/**
 * Gestor de Audio Integral (audioService.js):
 *  1. Prioridad a archivos propios MP3/OGG (/public/audio/*.mp3).
 *  2. Fallback automático a Web Speech API (lang = 'ar-EG') + gancho listo para TTS externo.
 *  3. Soporte de velocidad normal (1.0x) y lenta (0.75x).
 *  4. Grabadora de voz del jugador (MediaRecorder API) para practicar y comparar pronunciación.
 *  5. Reconocimiento de voz (Web Speech Recognition en 'ar-EG') para el Chat Libre.
 */

class AudioService {
  constructor() {
    this.currentAudio = null;
    this.missingAudioCache = new Set();
    this.externalTtsHandler = null; // Hook opcional para conectar ElevenLabs / Google Cloud TTS
    this.muted = false;

    // MediaRecorder state
    this.mediaRecorder = null;
    this.mediaStream = null;
    this.recordedChunks = [];
    this.lastRecordingUrl = null;
  }

  /**
   * Permite registrar un proveedor TTS externo opcional: async (arabicText, rate) => audioUrl
   */
  setExternalTtsHandler(fn) {
    this.externalTtsHandler = fn;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopPlayback();
    }
  }

  stopPlayback() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  async checkAudioFileExists(url) {
    if (!url || this.missingAudioCache.has(url)) return false;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.startsWith('audio/')) {
        return true;
      }
      this.missingAudioCache.add(url);
      return false;
    } catch {
      this.missingAudioCache.add(url);
      return false;
    }
  }

  pickArabicVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => v.lang?.toLowerCase() === 'ar-eg') ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('ar')) ||
      null
    );
  }

  speakWithWebSpeech(arabicText, rate = 1.0) {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !arabicText) {
        resolve({ source: 'none' });
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(arabicText);
      utterance.lang = 'ar-EG';
      utterance.rate = rate;

      const voice = this.pickArabicVoice();
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => resolve({ source: 'webspeech' });
      utterance.onerror = () => resolve({ source: 'webspeech-error' });

      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Reproduce una línea de diálogo dando prioridad al archivo MP3 propio
   * y haciendo fallback automático a TTS externo o Web Speech API (ar-EG).
   */
  async playDialogue({ arabic, audioFile, rate = 1.0, manual = false }) {
    if (this.muted && !manual) {
      return { source: 'muted' };
    }
    this.stopPlayback();

    // 1. Intentar archivo MP3/OGG propio si existe en /public/audio/
    if (audioFile) {
      const exists = await this.checkAudioFileExists(audioFile);
      if (exists) {
        try {
          const audio = new Audio(audioFile);
          audio.playbackRate = rate;
          this.currentAudio = audio;
          await audio.play();
          return { source: 'mp3' };
        } catch {
          // Si falla la reproducción, continuar a fallback
        }
      }
    }

    // 2. Hook preparado para TTS externo (si se configura en el futuro)
    if (this.externalTtsHandler && arabic) {
      try {
        const externalUrl = await this.externalTtsHandler(arabic, rate);
        if (externalUrl) {
          const audio = new Audio(externalUrl);
          audio.playbackRate = rate;
          this.currentAudio = audio;
          await audio.play();
          return { source: 'external-tts' };
        }
      } catch {
        // Fallback a Web Speech
      }
    }

    // 3. Fallback automático a Web Speech API (ar-EG)
    return this.speakWithWebSpeech(arabic, rate);
  }

  // ================= GRABADORA DE PRONUNCIACIÓN (MediaRecorder API) =================

  async startRecording() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Tu navegador no soporta grabación de micrófono.');
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaStream = stream;
    this.recordedChunks = [];

    const recorder = new MediaRecorder(stream);
    this.mediaRecorder = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };

    recorder.start();
    return true;
  }

  stopRecording() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(this.lastRecordingUrl);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        if (this.lastRecordingUrl) {
          URL.revokeObjectURL(this.lastRecordingUrl);
        }
        this.lastRecordingUrl = URL.createObjectURL(blob);

        if (this.mediaStream) {
          this.mediaStream.getTracks().forEach((t) => t.stop());
          this.mediaStream = null;
        }
        resolve(this.lastRecordingUrl);
      };

      this.mediaRecorder.stop();
    });
  }

  async playRecording(url = this.lastRecordingUrl) {
    if (!url) return false;
    this.stopPlayback();
    const audio = new Audio(url);
    this.currentAudio = audio;
    await audio.play();
    return true;
  }

  // ================= DICTADO POR VOZ EN ÁRABE EGIPCIO (ar-EG) =================

  isSpeechRecognitionSupported() {
    if (typeof window === 'undefined') return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  createEgyptianSpeechRecognizer({ onResult, onEnd, onError }) {
    if (!this.isSpeechRecognitionSupported()) return null;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = 'ar-EG';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      onResult?.(transcript);
    };

    recognition.onend = () => onEnd?.();
    recognition.onerror = (err) => onError?.(err);
    return recognition;
  }
}

export const audioService = new AudioService();
