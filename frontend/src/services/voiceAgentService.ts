// frontend/src/services/voiceAgentService.ts
// Multilingual Voice AI Agent Service for KaryaVaani
// Provides Web Speech API with fallback MediaRecorder audio upload to /api/voice/transcribe,
// and multilingual TTS speech synthesis for 12 Indian languages.

export interface IndicLanguage {
  id: string;
  name: string;
  nativeName: string;
  code: string;
}

export const SUPPORTED_LANGUAGES: IndicLanguage[] = [
  { id: 'en', name: 'English', nativeName: 'English', code: 'en-IN' },
  { id: 'hi', name: 'Hindi', nativeName: 'हिंदी', code: 'hi-IN' },
  { id: 'te', name: 'Telugu', nativeName: 'తెలుగు', code: 'te-IN' },
  { id: 'ta', name: 'Tamil', nativeName: 'தமிழ்', code: 'ta-IN' },
  { id: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', code: 'kn-IN' },
  { id: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', code: 'ml-IN' },
  { id: 'bn', name: 'Bengali', nativeName: 'বাংলা', code: 'bn-IN' },
  { id: 'mr', name: 'Marathi', nativeName: 'मराठी', code: 'mr-IN' },
  { id: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', code: 'gu-IN' },
  { id: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', code: 'pa-IN' },
  { id: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', code: 'or-IN' },
  { id: 'ur', name: 'Urdu', nativeName: 'اردو', code: 'ur-IN' },
];

export type VoiceState =
  | 'IDLE'
  | 'REQUESTING_PERMISSION'
  | 'LISTENING'
  | 'PROCESSING'
  | 'RESPONDING'
  | 'SPEAKING'
  | 'AWAITING_CONFIRMATION'
  | 'ERROR';

export interface AIResponseData {
  conversationId: string;
  replyText: string;
  intent?: string;
  categoryId?: string;
  previewReady?: boolean;
  preview?: {
    title: string;
    serviceType: string;
    description: string;
    location: string;
    priority: string;
    fields: Array<{ key: string; label: string; value: string }>;
    spokenSummary?: string;
  };
  missingFields?: string[];
  clarificationQuestion?: string;
  source?: 'gemini' | 'offline_fallback';
  provider?: string;
}

class VoiceAgentService {
  private recognition: any = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private mediaStream: MediaStream | null = null;
  private isListeningActive = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      }
    }
  }

  public getLanguageConfig(nameOrCode: string): IndicLanguage {
    return (
      SUPPORTED_LANGUAGES.find(
        (l) =>
          l.name.toLowerCase() === nameOrCode.toLowerCase() ||
          l.code.toLowerCase() === nameOrCode.toLowerCase() ||
          l.id.toLowerCase() === nameOrCode.toLowerCase()
      ) || SUPPORTED_LANGUAGES[0]
    );
  }

  // 1. START LISTENING (Push-to-talk)
  public async startListening({
    language,
    onTranscriptUpdate,
    onError,
    onListeningStarted,
  }: {
    language: string;
    onTranscriptUpdate: (transcript: string, isFinal: boolean) => void;
    onError: (err: string) => void;
    onListeningStarted: () => void;
  }): Promise<void> {
    if (this.isListeningActive) {
      return;
    }

    const langConfig = this.getLanguageConfig(language);
    this.isListeningActive = true;
    this.audioChunks = [];

    // Prefer Web Speech API if supported in browser
    if (this.recognition) {
      try {
        this.recognition.lang = langConfig.code;

        let accumulatedFinal = '';

        this.recognition.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              accumulatedFinal += (accumulatedFinal ? ' ' : '') + transcript;
            } else {
              interim += transcript;
            }
          }
          const fullText = (accumulatedFinal + (interim ? ' ' + interim : '')).trim();
          onTranscriptUpdate(fullText, Boolean(accumulatedFinal && !interim));
        };

        this.recognition.onerror = (event: any) => {
          console.warn('SpeechRecognition warning/error:', event.error);
          if (event.error === 'not-allowed') {
            onError('Microphone access denied. Please grant permission in your browser.');
            this.stopListening();
          } else if (event.error === 'network') {
            // Switch gracefully to MediaRecorder audio upload
            this.startMediaRecorderFallback(langConfig.code, onTranscriptUpdate, onError);
          }
        };

        this.recognition.onstart = () => {
          onListeningStarted();
        };

        this.recognition.start();
        return;
      } catch (err: any) {
        console.warn('SpeechRecognition failed to start, falling back to MediaRecorder:', err);
      }
    }

    // Fallback: MediaRecorder audio stream capture
    await this.startMediaRecorderFallback(langConfig.code, onTranscriptUpdate, onError);
    onListeningStarted();
  }

  private async startMediaRecorderFallback(
    langCode: string,
    onTranscriptUpdate: (transcript: string, isFinal: boolean) => void,
    onError: (err: string) => void
  ) {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        onError('Voice recording is not supported in this browser.');
        return;
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.mediaStream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(250);
      onTranscriptUpdate('Listening via audio recorder...', false);
    } catch (err: any) {
      console.error('MediaRecorder permission error:', err);
      onError('Unable to access microphone. Please check permissions.');
      this.stopListening();
    }
  }

  // 2. STOP LISTENING & GET FINAL TRANSCRIPT
  public async stopListening(): Promise<string> {
    this.isListeningActive = false;

    // Stop Web Speech API if active
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (_) { }
    }

    // Stop MediaRecorder if active
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      return new Promise<string>((resolve) => {
        if (!this.mediaRecorder) {
          resolve('');
          return;
        }

        this.mediaRecorder.onstop = async () => {
          try {
            if (this.mediaStream) {
              this.mediaStream.getTracks().forEach((track) => track.stop());
              this.mediaStream = null;
            }

            if (this.audioChunks.length === 0) {
              resolve('');
              return;
            }

            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
              const base64Data = reader.result as string;
              try {
                const apiRes = await fetch('/api/voice/transcribe', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ audioBase64: base64Data }),
                });
                const data = await apiRes.json();
                if (data.success && data.text) {
                  resolve(data.text);
                } else {
                  resolve('');
                }
              } catch (err) {
                console.error('Transcription API error:', err);
                resolve('');
              }
            };
          } catch (err) {
            console.error('Failed to process recorded audio blob:', err);
            resolve('');
          }
        };

        this.mediaRecorder.stop();
      });
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    return '';
  }

  // 3. TEXT-TO-SPEECH (TTS) MULTILINGUAL SPEECH SYNTHESIS & VOICE AVAILABILITY CHECK
  public checkVoiceAvailability(languageNameOrCode: string): {
    available: boolean;
    voiceName?: string;
    langCode: string;
    notice?: string;
  } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return {
        available: false,
        langCode: 'en-IN',
        notice: 'Browser speech synthesis is not supported on this device.',
      };
    }

    const langConfig = this.getLanguageConfig(languageNameOrCode);
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) {
      return {
        available: false,
        langCode: langConfig.code,
        notice: `Device TTS voice for ${langConfig.name} (${langConfig.nativeName}) is not pre-installed on this device. Speech output is unavailable; response displayed in text.`,
      };
    }

    const langPrefix = langConfig.code.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === langConfig.code.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix)) ||
      voices.find((v) => v.name.toLowerCase().includes(langConfig.name.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().includes('-in') || v.lang.toLowerCase().includes('_in'));

    if (matchedVoice) {
      return {
        available: true,
        voiceName: matchedVoice.name,
        langCode: matchedVoice.lang,
      };
    }

    // Always fallback to system voice so spoken output is never silenced
    const fallbackVoice = voices.find((v) => v.default) || voices.find((v) => v.lang.startsWith('en')) || voices[0];
    return {
      available: true,
      voiceName: fallbackVoice?.name,
      langCode: fallbackVoice?.lang || 'en-IN',
      notice: `Device TTS voice for ${langConfig.name} (${langConfig.nativeName}) is not pre-installed on this device. Using system voice fallback.`,
    };
  }

  public speak(
    text: string,
    languageNameOrCode: string,
    onStart?: () => void,
    onEnd?: () => void
  ): { spoken: boolean; notice?: string } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text || !text.trim()) {
      if (onEnd) onEnd();
      return { spoken: false, notice: 'Speech synthesis not supported.' };
    }

    try {
      window.speechSynthesis.cancel();

      const langConfig = this.getLanguageConfig(languageNameOrCode);
      const voices = window.speechSynthesis.getVoices() || [];
      const langPrefix = langConfig.code.split('-')[0].toLowerCase();

      // 1. Exact locale match
      let voice = voices.find((v) => v.lang.toLowerCase() === langConfig.code.toLowerCase());

      // 2. Language prefix match
      if (!voice) {
        voice = voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix));
      }

      // 3. Indian language match
      if (!voice) {
        voice =
          voices.find((v) => v.name.toLowerCase().includes(langConfig.name.toLowerCase())) ||
          voices.find((v) => v.lang.toLowerCase().includes('-in') || v.lang.toLowerCase().includes('_in'));
      }

      // 4. Guaranteed universal fallback (default voice, English voice, or first available)
      if (!voice && voices.length > 0) {
        voice = voices.find((v) => v.default) || voices.find((v) => v.lang.toLowerCase().startsWith('en')) || voices[0];
      }

      // Short delay ensures Chrome cancels cleanly before speaking
      setTimeout(() => {
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;

          if (voice) {
            utterance.voice = voice;
            // CRITICAL: Set utterance.lang to the voice's supported language to prevent Windows SAPI 'language-unavailable' drop
            utterance.lang = voice.lang || langConfig.code;
          } else {
            utterance.lang = langConfig.code;
          }

          // Retain global reference to defeat Chrome garbage-collection bug
          (window as any)._activeUtterance = utterance;

          if (onStart) utterance.onstart = onStart;
          utterance.onend = () => {
            (window as any)._activeUtterance = null;
            if (onEnd) onEnd();
          };
          utterance.onerror = (err) => {
            console.warn('Speech playback notice:', err);
            (window as any)._activeUtterance = null;
            if (onEnd) onEnd();
          };

          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn('SpeechSynthesis speak failed:', err);
          if (onEnd) onEnd();
        }
      }, 60);

      return { spoken: true };
    } catch (e) {
      console.warn('SpeechSynthesis error:', e);
      if (onEnd) onEnd();
      return { spoken: false };
    }
  }

  public cancelSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // 4. MULTI-TURN AI CONVERSATION API CALL
  public async sendConversationMessage({
    message,
    conversationId,
    language,
    token,
    userProfile,
  }: {
    message: string;
    conversationId: string | null;
    language: string;
    token?: string;
    userProfile?: any;
  }): Promise<AIResponseData> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let convId: string = conversationId || '';

    // Create session if not present
    if (!convId) {
      const createRes = await fetch('/api/conversations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          category_id: 'general',
          language,
          user_profile: userProfile,
        }),
      });

      if (!createRes.ok) {
        throw new Error(`Failed to create conversation session (${createRes.status})`);
      }
      const createData = await createRes.json();
      convId = createData.conversation?.id || 'conv_' + Date.now();
    }

    // Send user message
    const msgRes = await fetch(`/api/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content: message,
        input_type: 'voice',
      }),
    });

    if (!msgRes.ok) {
      throw new Error(`AI conversation error (${msgRes.status})`);
    }

    const msgData = await msgRes.json();

    return {
      conversationId: convId,
      replyText: msgData.replyText || msgData.ai_response?.content || 'Understood your request.',
      intent: msgData.intent,
      categoryId: msgData.categoryId,
      previewReady: Boolean(msgData.previewReady),
      preview: msgData.preview,
      missingFields: msgData.missingFields,
      clarificationQuestion: msgData.clarificationQuestion,
      source: msgData.source || 'gemini',
      provider: msgData.provider,
    };
  }
}

export const voiceAgent = new VoiceAgentService();
