// src/services/geminiLiveService.js
// Secure Server-Side Gemini Multimodal Live API WebSocket Proxy for KaryaVaani
// Provides bidirectional 16kHz PCM input and 24kHz PCM output streaming with
// zero-cost free-tier safeguards (5-min hard cap, 45-s inactivity timeout, zero PII, and quota error classification).

const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authMiddleware');

class GeminiLiveService {
  constructor() {
    this.activeSessions = new Map(); // clientWs -> sessionState
    this.globalActiveCount = 0;
    this.MAX_GLOBAL_CONCURRENT = 2; // Strict free-tier concurrency ceiling (Google cap is ~3)
    this.INACTIVITY_TIMEOUT_MS = 45 * 1000; // 45 seconds silence/inactivity timeout
    this.MAX_SESSION_DURATION_MS = 5 * 60 * 1000; // 5 minutes hard session duration cap
  }

  handleConnection(clientWs, req) {
    // 1. Verify User Session & Token
    const url = new URL(req.url, 'http://localhost');
    const token = url.searchParams.get('token') || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    const lang = url.searchParams.get('lang') || 'English';

    let user = null;
    if (token) {
      try {
        user = jwt.verify(token, JWT_SECRET);
      } catch (e) {
        // Allow guest sessions if valid guest format or verify error
        if (token.startsWith('guest_')) {
          user = { id: token, role: 'guest', name: 'Citizen Guest' };
        }
      }
    }

    if (!user) {
      this.sendToClient(clientWs, {
        type: 'error',
        errorType: 'AUTH_FAILED',
        message: 'Authentication required. Please sign in or use a guest session.'
      });
      clientWs.close(1008, 'UNAUTHENTICATED');
      return;
    }

    // 2. Concurrency Control (Safe Zero-Cost Free-Tier Ceiling)
    if (this.globalActiveCount >= this.MAX_GLOBAL_CONCURRENT) {
      this.sendToClient(clientWs, {
        type: 'error',
        errorType: 'CONCURRENCY_LIMIT',
        message: 'All free live voice lines are currently active. KaryaVaani is routing you to standard voice assistant mode.'
      });
      clientWs.close(1008, 'CONCURRENCY_LIMIT');
      return;
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      this.sendToClient(clientWs, {
        type: 'error',
        errorType: 'KEY_MISSING',
        message: 'AI service configuration is missing: GEMINI_API_KEY is not configured. Falling back to offline assistant.'
      });
      clientWs.close(1008, 'KEY_MISSING');
      return;
    }

    this.globalActiveCount++;
    const liveModel = process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live';
    const upstreamUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${geminiKey}`;

    console.log(`🎙️ [GeminiLive] Opening session for ${user.id} (${lang}) using ${liveModel}. Active: ${this.globalActiveCount}`);

    // Session State
    const session = {
      userId: user.id,
      language: lang,
      liveModel,
      clientWs,
      googleWs: null,
      isSetupComplete: false,
      startTime: Date.now(),
      inactivityTimer: null,
      hardCapTimer: null
    };
    this.activeSessions.set(clientWs, session);

    // Setup Timers
    this.resetInactivityTimer(session);
    session.hardCapTimer = setTimeout(() => {
      console.log(`⏰ [GeminiLive] Hard session duration cap (5 mins) reached for ${user.id}`);
      this.sendToClient(clientWs, {
        type: 'session_ended',
        reason: 'HARD_CAP_REACHED',
        message: 'Live voice session limit reached (5 mins). Tap the orb anytime to start a new turn.'
      });
      this.cleanupSession(clientWs, 1000, 'HARD_CAP_REACHED');
    }, this.MAX_SESSION_DURATION_MS);

    // 3. Connect to Upstream Google Gemini Live WebSocket
    try {
      const googleWs = new WebSocket(upstreamUrl);
      session.googleWs = googleWs;

      googleWs.on('open', () => {
        console.log(`✅ [GeminiLive] Connected to Google Gemini Live WebSocket`);
        this.sendSetupMessage(session);
      });

      googleWs.on('message', (data) => {
        this.handleGoogleMessage(session, data);
      });

      googleWs.on('error', (err) => {
        console.error('❌ [GeminiLive] Google WebSocket error:', err.message);
        this.sendToClient(clientWs, {
          type: 'error',
          errorType: 'UPSTREAM_ERROR',
          message: 'Voice connection to Gemini Live was interrupted. Falling back to offline engine.'
        });
      });

      googleWs.on('close', (code, reason) => {
        const reasonStr = reason ? reason.toString() : '';
        console.log(`🔒 [GeminiLive] Google WebSocket closed (${code}): ${reasonStr}`);
        const classification = this.classifyWebSocketClose(code, reasonStr);
        this.sendToClient(clientWs, {
          type: classification.type === 'NORMAL_CLOSURE' ? 'session_closed' : 'error',
          errorType: classification.type,
          message: classification.message
        });
        this.cleanupSession(clientWs, code, reasonStr);
      });
    } catch (err) {
      console.error('❌ [GeminiLive] Failed to create Google WebSocket:', err);
      this.sendToClient(clientWs, {
        type: 'error',
        errorType: 'CONNECTION_FAILED',
        message: 'Could not connect to Gemini Live service.'
      });
      this.cleanupSession(clientWs);
      return;
    }

    // 4. Handle Incoming Messages from Client
    clientWs.on('message', (message) => {
      this.handleClientMessage(session, message);
    });

    clientWs.on('close', () => {
      this.cleanupSession(clientWs);
    });

    clientWs.on('error', (err) => {
      console.warn('⚠️ [GeminiLive] Client WebSocket error:', err.message);
      this.cleanupSession(clientWs);
    });
  }

  sendSetupMessage(session) {
    const systemPrompt = `You are KaryaVaani (कार्यवाणी), an intelligent, conversational, and compassionate voice-first AI assistant for India.
You converse naturally in real-time spoken audio with native fluency in Indian languages.

User Language: ${session.language}

STRICT PRIVACY SHIELD RULE:
- NEVER ask the citizen to speak sensitive personal details (such as 12-digit Aadhaar numbers, PAN numbers, bank account numbers, OTPs, or passwords) aloud over voice.
- Only collect problem category, general issue description, and locality.

TWO CORE CAPABILITIES:
1. CAPABILITY A: GENERAL AI CONVERSATION (DEFAULT)
- Covers open-ended conversational questions: education, science, mathematics, technology, programming, general knowledge, history, culture, language translation, summaries, suggestions, everyday explanations, and multi-turn follow-ups (e.g. "Explain more", "Give an example", "Why?").
- Tone: Natural, friendly, concise, and optimized for spoken dialogue. Directly answer in ${session.language}.
- DO NOT invent government forms or force general questions into civic complaints.

2. CAPABILITY B: CIVIC & PUBLIC SERVICE ACTIONS
- Covers citizen action workflows: filing municipal complaints (broken streetlights, potholes, water leaks, garbage), healthcare OPD booking, or scholarships.
- When the citizen wants to report an issue and provides category, description, and locality: call the "create_draft_preview" function.
- DO NOT attempt to submit the request directly. The citizen MUST review and explicitly confirm on screen.`;

    const setupPayload = {
      setup: {
        model: `models/${session.liveModel}`,
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Puck'
              }
            }
          }
        },
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        tools: [
          {
            functionDeclarations: [
              {
                name: 'create_draft_preview',
                description: 'Prepare a structured citizen service or civic complaint draft preview for user review. Does NOT submit the request.',
                parameters: {
                  type: 'OBJECT',
                  properties: {
                    categoryId: { type: 'STRING', description: 'Category e.g. civic, health, education, business, utilities' },
                    title: { type: 'STRING', description: 'Short title of request' },
                    serviceType: { type: 'STRING', description: 'Specific service type' },
                    description: { type: 'STRING', description: 'Description of the issue' },
                    location: { type: 'STRING', description: 'Locality or area reported' },
                    priority: { type: 'STRING', enum: ['low', 'medium', 'high', 'emergency'] },
                    spokenSummary: { type: 'STRING', description: 'Short spoken summary in citizen language asking them to review and confirm' }
                  },
                  required: ['categoryId', 'title', 'description', 'location', 'spokenSummary']
                }
              }
            ]
          }
        ]
      }
    };

    if (session.googleWs && session.googleWs.readyState === WebSocket.OPEN) {
      session.googleWs.send(JSON.stringify(setupPayload));
    }
  }

  handleClientMessage(session, message) {
    this.resetInactivityTimer(session);

    let parsed = null;
    try {
      parsed = JSON.parse(message.toString());
    } catch (e) {
      return;
    }

    if (!session.googleWs || session.googleWs.readyState !== WebSocket.OPEN) {
      return;
    }

    // Client streaming raw 16kHz PCM audio chunk (Base64)
    if (parsed.type === 'audio' && parsed.data) {
      session.googleWs.send(JSON.stringify({
        realtimeInput: {
          mediaChunks: [
            {
              mimeType: 'audio/pcm;rate=16000',
              data: parsed.data
            }
          ]
        }
      }));
    } else if (parsed.type === 'text' && parsed.text) {
      session.googleWs.send(JSON.stringify({
        clientContent: {
          turns: [
            {
              role: 'user',
              parts: [{ text: parsed.text }]
            }
          ],
          turnComplete: true
        }
      }));
    }
  }

  async handleGoogleMessage(session, rawData) {
    this.resetInactivityTimer(session);

    let text = '';
    if (typeof rawData === 'string') {
      text = rawData;
    } else if (Buffer.isBuffer(rawData)) {
      text = rawData.toString('utf8');
    } else if (rawData && typeof rawData.text === 'function') {
      text = await rawData.text();
    } else {
      text = rawData.toString();
    }

    let msg = null;
    try {
      msg = JSON.parse(text);
    } catch (e) {
      return;
    }

    // 1. Setup Complete
    if (msg.setupComplete) {
      session.isSetupComplete = true;
      this.sendToClient(session.clientWs, {
        type: 'setup_complete',
        message: 'Live voice connection established.'
      });
      return;
    }

    // 2. Server Content (Live Audio Response & Interruption)
    if (msg.serverContent) {
      // Barge-in Interruption Signal from Gemini VAD
      if (msg.serverContent.interrupted) {
        this.sendToClient(session.clientWs, {
          type: 'interrupted',
          message: 'User interrupted assistant speech.'
        });
      }

      // Model Turn Audio & Text Parts
      if (msg.serverContent.modelTurn) {
        const parts = msg.serverContent.modelTurn.parts || [];
        for (const p of parts) {
          if (p.inlineData && p.inlineData.data) {
            this.sendToClient(session.clientWs, {
              type: 'audio',
              mimeType: p.inlineData.mimeType || 'audio/pcm;rate=24000',
              data: p.inlineData.data
            });
          }
          if (p.text) {
            this.sendToClient(session.clientWs, {
              type: 'transcript',
              text: p.text
            });
          }
        }
      }

      if (msg.serverContent.turnComplete) {
        this.sendToClient(session.clientWs, {
          type: 'turn_complete'
        });
      }
    }

    // 3. Tool Calls (Structured Draft Preview Generation)
    if (msg.toolCall) {
      const calls = msg.toolCall.functionCalls || [];
      for (const call of calls) {
        if (call.name === 'create_draft_preview') {
          const args = call.args || {};
          const previewData = {
            categoryId: args.categoryId || 'civic',
            serviceType: args.serviceType || 'Citizen Service Request',
            title: args.title || 'Civic Request Draft',
            description: args.description || '',
            location: args.location || '',
            priority: args.priority || 'medium',
            spokenSummary: args.spokenSummary || 'I have prepared your request preview. Please review and confirm on screen.',
            fields: [
              { key: 'category', label: 'Service Category', value: (args.categoryId || 'civic').toUpperCase() },
              { key: 'details', label: 'Problem Description', value: args.description || '' },
              { key: 'location', label: 'Reported Locality', value: args.location || '' },
              { key: 'status', label: 'Submission State', value: 'Draft Ready for Citizen Confirmation' }
            ]
          };

          // Forward structured preview to client
          this.sendToClient(session.clientWs, {
            type: 'preview_ready',
            preview: previewData
          });

          // Respond back to Google Live to complete the tool interaction
          if (session.googleWs && session.googleWs.readyState === WebSocket.OPEN) {
            session.googleWs.send(JSON.stringify({
              toolResponse: {
                functionResponses: [
                  {
                    response: { output: { success: true, previewPrepared: true } },
                    id: call.id
                  }
                ]
              }
            }));
          }
        }
      }
    }
  }

  resetInactivityTimer(session) {
    if (session.inactivityTimer) {
      clearTimeout(session.inactivityTimer);
    }
    session.inactivityTimer = setTimeout(() => {
      console.log(`⏱️ [GeminiLive] Inactivity timeout (45s) triggered for ${session.userId}`);
      this.sendToClient(session.clientWs, {
        type: 'session_idle',
        reason: 'INACTIVITY',
        message: 'Voice session paused due to 45 seconds of silence. Tap the orb to resume.'
      });
      this.cleanupSession(session.clientWs, 1000, 'INACTIVITY');
    }, this.INACTIVITY_TIMEOUT_MS);
  }

  classifyWebSocketClose(code, reason) {
    const r = (reason || '').toLowerCase();
    if (code === 1000) {
      return { type: 'NORMAL_CLOSURE', message: 'Voice session ended cleanly.' };
    }
    if (code === 1008) {
      if (r.includes('resource_exhausted') || r.includes('quota') || r.includes('rate')) {
        return { type: 'QUOTA_EXHAUSTED', message: 'Daily free AI voice limit reached. Continuing in offline voice mode.' };
      }
      if (r.includes('not supported') || r.includes('not found')) {
        return { type: 'MODEL_UNSUPPORTED', message: 'Configured Live model is not supported on this endpoint.' };
      }
      if (r.includes('unauthenticated') || r.includes('api_key') || r.includes('permission_denied')) {
        return { type: 'AUTH_FAILED', message: 'API key validation failed.' };
      }
      if (r.includes('safety') || r.includes('blocked')) {
        return { type: 'SAFETY_BLOCKED', message: 'Speech was flagged by safety filters.' };
      }
      return { type: 'POLICY_VIOLATION', message: `Session policy error: ${reason}` };
    }
    if (code === 1006) {
      return { type: 'NETWORK_DROPPED', message: 'Network connection lost. Reconnecting...' };
    }
    return { type: 'UNKNOWN_ERROR', message: `Connection closed (${code}): ${reason}` };
  }

  sendToClient(clientWs, data) {
    if (clientWs && clientWs.readyState === WebSocket.OPEN) {
      try {
        clientWs.send(JSON.stringify(data));
      } catch (e) {
        console.warn('⚠️ [GeminiLive] Failed to send to client:', e.message);
      }
    }
  }

  cleanupSession(clientWs, code = 1000, reason = 'Normal') {
    const session = this.activeSessions.get(clientWs);
    if (!session) return;

    if (session.inactivityTimer) clearTimeout(session.inactivityTimer);
    if (session.hardCapTimer) clearTimeout(session.hardCapTimer);

    if (session.googleWs) {
      try {
        session.googleWs.removeAllListeners();
        if (session.googleWs.readyState === WebSocket.OPEN) {
          session.googleWs.close();
        }
      } catch (e) {}
    }

    if (clientWs.readyState === WebSocket.OPEN) {
      try {
        clientWs.close(code, reason);
      } catch (e) {}
    }

    this.activeSessions.delete(clientWs);
    this.globalActiveCount = Math.max(0, this.globalActiveCount - 1);
    console.log(`🧹 [GeminiLive] Session cleaned up for ${session.userId}. Remaining: ${this.globalActiveCount}`);
  }
}

module.exports = new GeminiLiveService();
