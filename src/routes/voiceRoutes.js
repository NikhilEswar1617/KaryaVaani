// src/routes/voiceRoutes.js
// Voice Speech-to-Text and Text-to-Speech Endpoints

const express = require('express');
const router = express.Router();
const { LANGUAGES } = require('../config/constants');

// GET /api/voice/languages
router.get('/languages', (req, res) => {
  res.json({
    success: true,
    languages: LANGUAGES
  });
});

// POST /api/voice/transcribe - Multimodal Audio Transcription via Gemini / WebSpeech Fallback
router.post('/transcribe', async (req, res) => {
  const { audioBase64, mimeType = 'audio/webm', language = 'hi-IN', simulatedText } = req.body;

  // 1. If text was already transcribed by client WebSpeech, echo back verified
  if (simulatedText) {
    return res.json({
      success: true,
      transcript: simulatedText.trim(),
      text: simulatedText.trim(),
      language,
      source: 'client_webspeech',
      isFinal: true
    });
  }

  // 2. Validate audio payload presence
  if (!audioBase64) {
    return res.status(400).json({
      success: false,
      error: 'NO_AUDIO_DATA',
      message: 'No audio data received. Please record speech before requesting transcription.'
    });
  }

  // 3. Validate supported audio MIME types
  const SUPPORTED_AUDIO_MIMES = [
    'audio/webm',
    'audio/wav',
    'audio/wave',
    'audio/x-wav',
    'audio/mp3',
    'audio/mpeg',
    'audio/ogg',
    'audio/aac',
    'audio/flac',
    'audio/m4a'
  ];
  const cleanMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  if (cleanMime && !SUPPORTED_AUDIO_MIMES.includes(cleanMime)) {
    return res.status(400).json({
      success: false,
      error: 'UNSUPPORTED_AUDIO_FORMAT',
      message: `Unsupported audio format '${cleanMime}'. Supported audio formats: ${SUPPORTED_AUDIO_MIMES.join(', ')}.`
    });
  }

  // 4. Validate base64 encoding format
  const rawBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
  const base64Regex = /^[A-Za-z0-9+/=]+$/;
  if (!rawBase64 || rawBase64.length < 8 || !base64Regex.test(rawBase64.replace(/\s+/g, ''))) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_AUDIO_DATA',
      message: 'Audio payload contains invalid base64 encoding.'
    });
  }

  // 5. Real audio transcription using Google Gemini Multimodal Audio API
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

  if (geminiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inlineData: {
                  mimeType: cleanMime || 'audio/webm',
                  data: rawBase64
                }
              },
              {
                text: `Transcribe the speech in this audio exactly in its original language (${language}). Return ONLY the raw transcript text with no explanations, no translations, and no markdown formatting.`
              }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 256
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const rawTranscript = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        if (rawTranscript) {
          return res.json({
            success: true,
            transcript: rawTranscript,
            text: rawTranscript,
            language,
            source: 'gemini_multimodal',
            isFinal: true
          });
        }
      }
    } catch (err) {
      console.warn('⚠️ Gemini multimodal audio transcription notice:', err.message);
    }
  }

  // 6. Return service availability status when Gemini key is unconfigured
  return res.status(503).json({
    success: false,
    error: 'TRANSCRIPTION_SERVICE_UNAVAILABLE',
    message: 'AI service configuration is missing: Server audio transcription requires GEMINI_API_KEY. Please use native browser speech recognition or configure your Gemini API key.'
  });
});

// GET /api/voice/tts - Real-time zero-cost loud speech synthesis audio stream
router.get('/tts', async (req, res) => {
  const { text, lang = 'en', gender = 'female' } = req.query;
  if (!text || !text.trim()) {
    return res.status(400).send('No text provided');
  }

  // Map incoming language name or tag to Google TTS code
  const codeMap = {
    english: 'en',
    en: 'en',
    'en-in': 'en',
    'en-us': 'en',
    hindi: 'hi',
    hi: 'hi',
    'hi-in': 'hi',
    telugu: 'te',
    te: 'te',
    'te-in': 'te',
    tamil: 'ta',
    ta: 'ta',
    'ta-in': 'ta',
    kannada: 'kn',
    kn: 'kn',
    'kn-in': 'kn',
    malayalam: 'ml',
    ml: 'ml',
    'ml-in': 'ml',
    bengali: 'bn',
    bn: 'bn',
    'bn-in': 'bn',
    marathi: 'mr',
    mr: 'mr',
    'mr-in': 'mr'
  };

  const cleanLang = (lang || 'en').toLowerCase().trim();
  const ttsLang = codeMap[cleanLang] || codeMap[cleanLang.split('-')[0]] || 'en';

  // Sanitize text: remove markdown formatting and limit length for single utterance
  const cleanText = text
    .replace(/[*_#`~[\]()<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 240);

  try {
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=${ttsLang}&client=tw-ob`;
    const upstream = await fetch(ttsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!upstream.ok) {
      return res.status(502).send('Upstream TTS service returned ' + upstream.status);
    }

    const buffer = await upstream.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Content-Length', buffer.byteLength);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.warn('TTS proxy error:', err.message);
    res.status(500).send('TTS processing error');
  }
});

// POST /api/voice/speak
router.post('/speak', (req, res) => {
  const { text, language = 'Hindi' } = req.body;
  const langObj = LANGUAGES.find(l => l.name.toLowerCase() === language.toLowerCase()) || LANGUAGES[1]; // default Hindi

  res.json({
    success: true,
    text,
    voiceCode: langObj.voiceCode,
    language: langObj.name,
    rate: 1.0,
    pitch: 1.05
  });
});

module.exports = router;
