// app.js
// KaryaVaani (कार्यवाणी) 2.0 — Master Frontend Client Controller
// Connects existing UI screens, navigation, 3D voice canvas, WebSpeech STT/TTS, and REST APIs

(function () {
  'use strict';

  // --- 1. GLOBAL STATE & CONFIGURATION ---
  const API_BASE = '/api';
  const state = {
    token: localStorage.getItem('kv_token') || null,
    user: JSON.parse(localStorage.getItem('kv_user') || 'null'),
    preferences: JSON.parse(localStorage.getItem('kv_preferences') || '{"preferred_language":"English","text_scale":"normal","high_contrast":0,"always_read_aloud":1,"input_mode":"voice_first"}'),
    currentScreen: 1,
    currentConversationId: null,
    currentRequestId: null,
    currentPreview: null,
    activeLanguage: 'English',
    isListening: false,
    recognition: null,
    countdownTimer: null,
    countdownSeconds: 5
  };

  // --- 2. AUTHENTICATION & SESSION MANAGEMENT ---
  async function apiRequest(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (state.token) {
      headers['Authorization'] = `Bearer ${state.token}`;
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }
      return data;
    } catch (err) {
      console.warn(`API Error [${endpoint}]:`, err.message);
      // Authenticate login strictly against Supabase
      if (endpoint === '/auth/login') {
        const body = options.body ? JSON.parse(options.body) : {};
        const email = (body.identifier || body.email || '').toLowerCase().trim();
        const pwd = body.password || '';

        try {
          const sRes = await fetch('https://naonrgmmqbipjdwgtalg.supabase.co/auth/v1/token?grant_type=password', {
            method: 'POST',
            headers: {
              'apikey': 'sb_publishable_TwsndQ1kdvv7y3_KUzwMhw_XcwiSRHZ',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password: pwd })
          });
          const sData = await sRes.json();
          if (sRes.ok && sData.access_token) {
            const supaUser = sData.user;
            const meta = supaUser.user_metadata || {};
            let cleanName = meta.name || meta.full_name;
            if (!cleanName && supaUser.email) {
              const rawPrefix = supaUser.email.split('@')[0].replace(/[0-9]/g, '');
              if (rawPrefix.toLowerCase().includes('nikhileswar') && rawPrefix.toLowerCase().includes('kakarla')) {
                cleanName = 'Nikhileswar Kakarla';
              } else {
                cleanName = rawPrefix ? rawPrefix.replace(/[._\-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).trim() : supaUser.email.split('@')[0];
              }
            }
            return {
              success: true,
              token: sData.access_token,
              user: {
                id: supaUser.id,
                name: cleanName || 'Citizen',
                email: supaUser.email,
                phone: meta.phone || '+91 98765 00000',
                city: meta.city || 'India',
                role: 'citizen'
              },
              preferences: {
                preferred_language: meta.preferred_language || 'English',
                always_read_aloud: true,
                high_contrast_mode: false,
                text_size: 'normal'
              }
            };
          } else {
            throw new Error(sData.error_description || sData.msg || 'Invalid email or password.');
          }
        } catch (supaErr) {
          throw new Error(supaErr.message || 'Invalid email or password.');
        }
      }

      // Guest demonstration session
      if (endpoint === '/auth/guest') {
        const citizen = {
          id: 'usr_guest_' + Date.now(),
          name: 'Guest Citizen',
          phone: '+91 98765 00000',
          email: 'guest@karyavaani.in',
          city: 'India',
          role: 'guest'
        };
        return {
          success: true,
          token: 'guest_token_' + Date.now(),
          user: citizen,
          preferences: {
            preferred_language: state.activeLanguage || 'English',
            always_read_aloud: true,
            high_contrast_mode: false,
            text_size: 'normal'
          }
        };
      }
      if (endpoint === '/requests') {
        const localRequests = JSON.parse(localStorage.getItem('kv_local_requests') || '[]');
        if (options.method === 'POST') {
          const body = JSON.parse(options.body || '{}');
          const newReq = {
            id: 'req_' + Date.now(),
            tracking_number: '#KV-' + Math.floor(1000 + Math.random() * 9000) + '-2026',
            user_id: state.user?.id || 'usr_local',
            category_id: body.category_id || 'civic',
            service_type: body.service_type || 'Civic Grievance',
            title: body.title || 'Civic Grievance',
            description: body.description || '',
            location: body.location || 'Local Division',
            status: 'acknowledged',
            created_at: new Date().toISOString()
          };
          localRequests.unshift(newReq);
          localStorage.setItem('kv_local_requests', JSON.stringify(localRequests));
          return { success: true, request: newReq };
        }
        return { success: true, count: localRequests.length, requests: localRequests };
      }
      if (endpoint === '/categories') {
        return { success: true, categories: [] };
      }
      if (endpoint === '/activities') {
        return { success: true, activities: [] };
      }
      throw err;
    }
  }

  // Session verification and recall of logged-in user profile, requests & activities
  async function ensureSession() {
    if (state.token && state.user) {
      try {
        const meData = await apiRequest('/auth/me');
        if (meData.success) {
          state.user = meData.user;
          state.preferences = meData.preferences || state.preferences;
          syncUserUI();
          loadMyRequests();
          loadDailyActivities();
          if (state.user && state.user.name && state.user.role !== 'guest' && window.navigateScreen) {
            window.navigateScreen(3);
          }
          return;
        }
      } catch (e) {
        console.warn('Session verification fallback (offline or cached):', e);
        if (state.user) {
          syncUserUI();
          loadMyRequests();
          loadDailyActivities();
          if (state.user && state.user.name && state.user.role !== 'guest' && window.navigateScreen) {
            window.navigateScreen(3);
          }
          return;
        }
      }
    }

    // Unauthenticated state: do not auto-login with fake accounts
    clearSession();
    syncUserUI();
  }

  function setSession(token, user, preferences, shouldNavigateToVoice = false) {
    state.token = token;
    state.user = user;
    state.preferences = preferences || state.preferences;
    localStorage.setItem('kv_token', token);
    localStorage.setItem('kv_user', JSON.stringify(user));
    localStorage.setItem('kv_preferences', JSON.stringify(preferences || state.preferences));
    syncUserUI();
    loadMyRequests();
    loadDailyActivities();
    if (typeof window.resetAuthFormFields === 'function') {
      window.resetAuthFormFields();
    }
    if (shouldNavigateToVoice && window.navigateScreen) {
      window.navigateScreen(3);
    }
  }

  function clearSession() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('kv_token');
    localStorage.removeItem('kv_user');
    localStorage.removeItem('kv_preferences');
    syncUserUI();
    if (typeof window.resetAuthFormFields === 'function') {
      window.resetAuthFormFields();
    }
    loadMyRequests();
    loadDailyActivities();
  }

  async function loginWithCredentials(identifier, password) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
    if (res.success) {
      setSession(res.token, res.user, res.preferences, true);
      if (window.playHapticChime) window.playHapticChime('success');
      return res;
    }
    throw new Error(res.error || 'Login failed');
  }

  async function registerNewAccount(userData) {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    if (res.success) {
      setSession(res.token, res.user, res.preferences, true);
      if (window.playHapticChime) window.playHapticChime('success');
      return res;
    }
    throw new Error(res.error || 'Registration failed');
  }

  async function loginWithGoogle({ email, name, googleId, avatarUrl, preferred_language, city }) {
    const res = await apiRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ email, name, googleId, avatarUrl, preferred_language, city })
    });
    if (res.success) {
      setSession(res.token, res.user, res.preferences, true);
      if (window.playHapticChime) window.playHapticChime('success');
      return res;
    }
    throw new Error(res.error || 'Google authentication failed');
  }

  function syncUserUI() {
    const user = state.user;
    const userName = user?.name || 'Citizen';
    const userPhone = user?.phone || (user ? '+91 98765 00000' : 'Sign in to access your profile');
    const userEmail = user?.email || (user ? 'user@karyavaani.in' : 'Not signed in');
    const userCity = user?.city || 'India';
    const userRole = user?.role || (user ? 'Citizen' : 'Guest');

    // Update Home Dashboard Profile Name
    const homeNameEl = document.getElementById('home-user-name');
    if (homeNameEl) homeNameEl.innerText = userName;

    // Update Screen 10 Profile Card & Account Details
    const profName = document.getElementById('profile-user-name');
    if (profName) profName.innerText = userName;

    const profPhone = document.getElementById('profile-user-phone');
    if (profPhone) {
      profPhone.innerHTML = user ? `${userPhone} • <span id="profile-user-city">${userCity}</span>` : 'Sign in to view account';
    }

    const profRole = document.getElementById('profile-user-role');
    if (profRole) profRole.innerText = user ? (userRole.toUpperCase() === 'CITIZEN' ? 'Verified Citizen' : userRole) : 'Not Logged In';

    const detailName = document.getElementById('profile-detail-name');
    if (detailName) detailName.innerText = user ? userName : 'Sign In Required';

    const detailPhone = document.getElementById('profile-detail-phone');
    if (detailPhone) detailPhone.innerText = user ? userPhone : '—';

    const detailEmail = document.getElementById('profile-detail-email');
    if (detailEmail) detailEmail.innerText = user ? userEmail : '—';

    const detailCity = document.getElementById('profile-detail-city');
    if (detailCity) detailCity.innerText = user ? userCity : '—';

    // Update Side Navigation Drawer User Info
    const drawerName = document.getElementById('drawer-user-name');
    if (drawerName) drawerName.innerText = userName;

    const drawerPhone = document.getElementById('drawer-user-phone');
    if (drawerPhone) drawerPhone.innerText = user ? `${userPhone} • ${userCity}` : 'Sign in to manage your account';

    // Update Confirmation Screen Applicant Details
    const confApplicant = document.getElementById('conf-applicant-details');
    if (confApplicant) confApplicant.innerText = user ? `${userName} • ${userPhone}` : 'Citizen • Mobile Verified';

    // Update Session Buttons & Status
    const signoutBtn = document.getElementById('profile-signout-btn');
    if (signoutBtn) {
      signoutBtn.style.display = user ? 'flex' : 'none';
    }
    const switchBtnText = document.querySelector('#profile-switch-btn span:first-child');
    if (switchBtnText) {
      switchBtnText.innerText = user ? 'Switch User' : 'Sign In to Account';
    }
    const sessionStatus = document.getElementById('profile-session-status');
    if (sessionStatus) {
      sessionStatus.innerText = user ? 'Secured Session' : 'Guest / Signed Out';
    }
    const accountStatus = document.getElementById('profile-account-status');
    if (accountStatus) {
      accountStatus.innerText = user ? 'Active Account' : 'Guest Mode';
    }
    const drawerLogoutSpan = document.getElementById('drawer-item-logout');
    if (drawerLogoutSpan) {
      drawerLogoutSpan.innerText = user ? 'Logout' : 'Sign In';
    }

    // Update Language UI
    const targetLang = state.preferences?.preferred_language || localStorage.getItem('kv_lang') || 'English';
    state.activeLanguage = targetLang;
    if (window.applyAppLanguage) {
      window.applyAppLanguage(targetLang);
    }
  }

  window.syncUserUI = syncUserUI;

  // --- 3. SPEECH-TO-TEXT & AUDIO SYNTHESIS ---
  let mediaRecorderInstance = null;
  let audioChunksBuffer = [];
  let mediaStreamInstance = null;

  async function startMediaRecorderFallback(bcpTag) {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        updateVoiceStatus('Microphone not supported', 'bg-rose-100 text-rose-800');
        state.isListening = false;
        return;
      }
      mediaStreamInstance = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderInstance = new MediaRecorder(mediaStreamInstance);
      audioChunksBuffer = [];

      mediaRecorderInstance.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksBuffer.push(e.data);
      };

      mediaRecorderInstance.onstart = () => {
        state.isListening = true;
        updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white');
        const transcriptEl = document.getElementById('orb-transcript-text');
        if (transcriptEl) transcriptEl.innerText = '"Listening via microphone..."';
      };

      mediaRecorderInstance.onstop = async () => {
        state.isListening = false;
        if (mediaStreamInstance) {
          mediaStreamInstance.getTracks().forEach(t => t.stop());
          mediaStreamInstance = null;
        }
        if (audioChunksBuffer.length === 0) {
          updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
          return;
        }

        updateVoiceStatus('Transcribing speech...', 'bg-indigo-600 text-white');
        const audioBlob = new Blob(audioChunksBuffer, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          try {
            const res = await fetch('/api/voice/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: reader.result, language: bcpTag })
            });
            const data = await res.json();
            if (data && data.success && data.text) {
              const transcriptEl = document.getElementById('orb-transcript-text');
              if (transcriptEl) transcriptEl.innerText = `"${data.text}"`;
              handleUserSpokenMessage(data.text);
            } else {
              updateVoiceStatus('Could not understand speech', 'bg-amber-100 text-amber-800');
              setTimeout(() => updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800'), 2000);
            }
          } catch (err) {
            console.error('Transcription error:', err);
            updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
          }
        };
      };

      mediaRecorderInstance.start(250);
    } catch (err) {
      console.warn('Microphone access error:', err);
      updateVoiceStatus('Microphone access denied', 'bg-rose-100 text-rose-800');
      state.isListening = false;
    }
  }

  let speechSilenceTimer = null;
  let lastRecognizedSpeech = '';

  function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Map Indic languages to BCP-47 tags
    const langMap = {
      English: 'en-IN',
      Hindi: 'hi-IN',
      Telugu: 'te-IN',
      Tamil: 'ta-IN',
      Kannada: 'kn-IN',
      Malayalam: 'ml-IN',
      Bengali: 'bn-IN',
      Marathi: 'mr-IN'
    };
    recognition.lang = langMap[state.activeLanguage] || 'en-IN';

    recognition.onstart = () => {
      state.isListening = true;
      lastRecognizedSpeech = '';
      if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
      updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white animate-pulse');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const display = (finalTranscript || interim || '').trim();
      if (display) {
        lastRecognizedSpeech = display;
        const transcriptEl = document.getElementById('orb-transcript-text');
        if (transcriptEl) transcriptEl.innerText = `"${display}"`;
      }

      if (speechSilenceTimer) clearTimeout(speechSilenceTimer);

      if (finalTranscript && finalTranscript.trim()) {
        const textToProcess = finalTranscript.trim();
        lastRecognizedSpeech = '';
        stopLiveVoiceCapture();
        handleUserSpokenMessage(textToProcess);
      } else if (lastRecognizedSpeech && lastRecognizedSpeech.length > 1) {
        // Auto-finalize on speech pause (1.5 seconds)
        speechSilenceTimer = setTimeout(() => {
          if (state.isListening && lastRecognizedSpeech) {
            const textToProcess = lastRecognizedSpeech.trim();
            lastRecognizedSpeech = '';
            stopLiveVoiceCapture();
            handleUserSpokenMessage(textToProcess);
          }
        }, 1500);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition notice:', event.error);
      if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
      const activeLang = state.activeLanguage || localStorage.getItem('kv_lang') || 'English';
      const bcpTag = langMap[activeLang] || 'en-IN';

      if (event.error === 'network' || event.error === 'not-allowed') {
        try { recognition.stop(); } catch(e) {}
        startMediaRecorderFallback(bcpTag);
        return;
      }
      state.isListening = false;
      updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
    };

    recognition.onend = () => {
      state.isListening = false;
      if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
      if (lastRecognizedSpeech && lastRecognizedSpeech.trim()) {
        const textToProcess = lastRecognizedSpeech.trim();
        lastRecognizedSpeech = '';
        handleUserSpokenMessage(textToProcess);
      }
    };

    return recognition;
  }

  // --- 3.1 REAL-TIME GEMINI MULTIMODAL LIVE VOICE CLIENT ---
  let playbackAudioContext = null;
  let scheduledPlayTime = 0;
  let activeAudioSources = [];

  function initPlaybackContext() {
    if (!playbackAudioContext || playbackAudioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      playbackAudioContext = new AudioCtx({ sampleRate: 24000 });
      scheduledPlayTime = playbackAudioContext.currentTime;
      activeAudioSources = [];
    }
    if (playbackAudioContext.state === 'suspended') {
      playbackAudioContext.resume();
    }
  }

  function base64ToFloat32Array(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }
    return float32Array;
  }

  function playPcm24kChunk(base64Data) {
    try {
      initPlaybackContext();
      const float32 = base64ToFloat32Array(base64Data);
      if (float32.length === 0) return;

      const audioBuffer = playbackAudioContext.createBuffer(1, float32.length, 24000);
      audioBuffer.getChannelData(0).set(float32);

      const sourceNode = playbackAudioContext.createBufferSource();
      sourceNode.buffer = audioBuffer;
      sourceNode.connect(playbackAudioContext.destination);

      const now = playbackAudioContext.currentTime;
      if (scheduledPlayTime < now) {
        scheduledPlayTime = now + 0.03;
      }

      sourceNode.start(scheduledPlayTime);
      scheduledPlayTime += audioBuffer.duration;
      activeAudioSources.push(sourceNode);

      sourceNode.onended = () => {
        const idx = activeAudioSources.indexOf(sourceNode);
        if (idx !== -1) activeAudioSources.splice(idx, 1);
      };
    } catch (e) {
      console.warn('PCM playback error:', e);
    }
  }

  function stopAndClearPlaybackQueue() {
    for (const src of activeAudioSources) {
      try { src.stop(); src.disconnect(); } catch (e) {}
    }
    activeAudioSources = [];
    if (playbackAudioContext) {
      scheduledPlayTime = playbackAudioContext.currentTime;
    }
  }

  function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  const LiveVoiceClient = {
    ws: null,
    audioContext: null,
    workletNode: null,
    mediaStream: null,
    isConnected: false,

    async startSession(lang) {
      this.stopSession();

      return new Promise((resolve) => {
        try {
          const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
          const token = state.token || 'guest_' + Date.now();
          const wsUrl = `${protocol}//${window.location.host}/api/voice/live?token=${encodeURIComponent(token)}&lang=${encodeURIComponent(lang)}`;

          updateVoiceStatus('Connecting Live AI...', 'bg-indigo-600 text-white animate-pulse');
          this.ws = new WebSocket(wsUrl);

          this.ws.onopen = async () => {
            console.log('🎙️ [LiveVoiceClient] WebSocket connected. Starting mic stream...');
            try {
              await this.startMicrophoneCapture();
              this.isConnected = true;
              resolve(true);
            } catch (micErr) {
              console.warn('Microphone capture failed:', micErr);
              this.stopSession();
              resolve(false);
            }
          };

          this.ws.onmessage = (event) => {
            try {
              const msg = JSON.parse(event.data);
              this.handleServerMessage(msg);
            } catch (e) {}
          };

          this.ws.onerror = (err) => {
            console.warn('Live WebSocket error:', err);
            this.stopSession();
            resolve(false);
          };

          this.ws.onclose = (ev) => {
            console.log(`Live WebSocket closed (${ev.code}): ${ev.reason}`);
            this.isConnected = false;
            stopAndClearPlaybackQueue();
            if (this.mediaStream) {
              this.mediaStream.getTracks().forEach(t => t.stop());
              this.mediaStream = null;
            }
            if (ev.code === 1008 && ev.reason && ev.reason.includes('QUOTA')) {
              state.forceOfflineMode = true;
              updateVoiceStatus('Daily quota reached (Offline mode)', 'bg-amber-100 text-amber-800');
            } else {
              updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
            }
          };
        } catch (e) {
          console.warn('Failed to start Live session:', e);
          resolve(false);
        }
      });
    },

    async startMicrophoneCapture() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('getUserMedia not supported');
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);

      try {
        await this.audioContext.audioWorklet.addModule('/pcm-processor.js');
        this.workletNode = new AudioWorkletNode(this.audioContext, 'pcm-processor');

        this.workletNode.port.onmessage = (event) => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const base64Data = arrayBufferToBase64(event.data);
            this.ws.send(JSON.stringify({ type: 'audio', data: base64Data }));
          }
        };

        source.connect(this.workletNode);
        this.workletNode.connect(this.audioContext.destination);
      } catch (workletErr) {
        console.warn('AudioWorklet unavailable, using ScriptProcessorNode fallback:', workletErr);
        const scriptProcessor = this.audioContext.createScriptProcessor(2048, 1, 1);
        const targetRate = 16000;

        scriptProcessor.onaudioprocess = (e) => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            const ratio = this.audioContext.sampleRate / targetRate;
            const newLen = Math.floor(inputData.length / ratio);
            const pcm16 = new Int16Array(newLen);
            for (let i = 0; i < newLen; i++) {
              const sample = Math.max(-1, Math.min(1, inputData[Math.floor(i * ratio)]));
              pcm16[i] = sample < 0 ? sample * 32768 : sample * 32767;
            }
            const base64Data = arrayBufferToBase64(pcm16.buffer);
            this.ws.send(JSON.stringify({ type: 'audio', data: base64Data }));
          }
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(this.audioContext.destination);
      }
    },

    handleServerMessage(msg) {
      if (msg.type === 'setup_complete') {
        updateVoiceStatus('Listening to you... (Gemini Live)', 'bg-purple-600 text-white');
        const transcriptEl = document.getElementById('orb-transcript-text');
        if (transcriptEl) transcriptEl.innerText = '"Listening live via microphone..."';
      } else if (msg.type === 'audio') {
        updateVoiceStatus('KaryaVaani Speaking...', 'bg-teal-600 text-white');
        playPcm24kChunk(msg.data);
      } else if (msg.type === 'interrupted') {
        console.log('⚡ [LiveVoiceClient] User interrupted speech, clearing playback queue');
        stopAndClearPlaybackQueue();
        updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white');
      } else if (msg.type === 'transcript') {
        const transcriptEl = document.getElementById('orb-transcript-text');
        if (transcriptEl && msg.text) {
          transcriptEl.innerText = `"${msg.text}"`;
        }
      } else if (msg.type === 'preview_ready' && msg.preview) {
        state.currentPreview = msg.preview;
        populatePreviewScreen(msg.preview);
        updateVoiceStatus('Review Request Details', 'bg-purple-700 text-white');
        setTimeout(() => {
          window.navigateScreen(6);
        }, 1500);
      } else if (msg.type === 'turn_complete') {
        setTimeout(() => {
          if (this.isConnected) {
            updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white');
          }
        }, 800);
      } else if (msg.type === 'session_ended' || msg.type === 'session_idle') {
        updateVoiceStatus(msg.message || 'Session ended. Tap orb to speak.', 'bg-purple-100 text-purple-800');
        this.stopSession();
      } else if (msg.type === 'error') {
        console.warn('Live server error notice:', msg.message);
        if (msg.errorType === 'QUOTA_EXHAUSTED') {
          state.forceOfflineMode = true;
          updateVoiceStatus('Daily quota reached (Offline mode active)', 'bg-amber-100 text-amber-800');
        }
      }
    },

    stopSession() {
      this.isConnected = false;
      stopAndClearPlaybackQueue();
      if (this.mediaStream) {
        try { this.mediaStream.getTracks().forEach(t => t.stop()); } catch (e) {}
        this.mediaStream = null;
      }
      if (this.audioContext && this.audioContext.state !== 'closed') {
        try { this.audioContext.close(); } catch (e) {}
        this.audioContext = null;
      }
      if (this.ws) {
        try { this.ws.close(); } catch (e) {}
        this.ws = null;
      }
    }
  };

  async function startLiveVoiceCapture() {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    stopAndClearPlaybackQueue();
    if (speechSilenceTimer) {
      clearTimeout(speechSilenceTimer);
      speechSilenceTimer = null;
    }
    lastRecognizedSpeech = '';

    const langMap = {
      English: 'en-IN',
      Hindi: 'hi-IN',
      Telugu: 'te-IN',
      Tamil: 'ta-IN',
      Kannada: 'kn-IN',
      Malayalam: 'ml-IN',
      Bengali: 'bn-IN',
      Marathi: 'mr-IN'
    };
    const activeLang = state.activeLanguage || localStorage.getItem('kv_lang') || 'English';
    const bcpTag = langMap[activeLang] || 'en-IN';

    // 1. Android Native SpeechRecognizer via AndroidBridge
    if (window.AndroidBridge && typeof window.AndroidBridge.startVoiceRecognition === 'function') {
      try {
        state.isListening = true;
        updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white animate-pulse');
        const transcriptEl = document.getElementById('orb-transcript-text');
        if (transcriptEl) transcriptEl.innerText = '"Listening to your question..."';
        window.AndroidBridge.startVoiceRecognition(bcpTag);
        return;
      } catch (e) {
        console.warn('AndroidBridge voice recognition error:', e);
      }
    }

    // 2. Web Speech API (Chrome / Edge / Safari / Android WebView)
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        if (state.recognition) {
          try { state.recognition.abort(); } catch (e) {}
          state.recognition = null;
        }
        state.recognition = initSpeechRecognition();

        if (state.recognition) {
          state.recognition.lang = bcpTag;
          state.recognition.start();
          state.isListening = true;
          updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white animate-pulse');
          const transcriptEl = document.getElementById('orb-transcript-text');
          if (transcriptEl) transcriptEl.innerText = '"Listening to your question..."';
          return;
        }
      } catch (e) {
        console.warn('Recognition start exception, using MediaRecorder fallback:', e);
      }
    }

    // 3. Fallback when WebSpeech is unavailable or fails
    startMediaRecorderFallback(bcpTag);
  }

  function stopLiveVoiceCapture() {
    if (speechSilenceTimer) {
      clearTimeout(speechSilenceTimer);
      speechSilenceTimer = null;
    }
    LiveVoiceClient.stopSession();
    stopAndClearPlaybackQueue();

    if (window.AndroidBridge && typeof window.AndroidBridge.stopVoiceRecognition === 'function') {
      try {
        window.AndroidBridge.stopVoiceRecognition();
      } catch (e) {}
    }
    if (state.recognition) {
      try {
        state.recognition.stop();
      } catch (e) {}
    }
    if (mediaRecorderInstance && mediaRecorderInstance.state !== 'inactive') {
      try {
        mediaRecorderInstance.stop();
      } catch (e) {}
    }
    state.isListening = false;
  }

  function updateVoiceStatus(text, badgeClass) {
    const statusText = document.getElementById('orb-status-text');
    const badge = document.getElementById('orb-status-badge');
    if (statusText) statusText.innerText = text;
    if (badge) badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ' + badgeClass;
  }

  // --- 4. CONVERSATION-TO-ACTION PIPELINE ---
  async function startDomainFlow(domainId, initialPrompt) {
    window.navigateScreen(4);
    state.currentDomain = domainId;
    updateVoiceStatus('Starting Voice Assistant...', 'bg-purple-600 text-white');

    try {
      const convRes = await apiRequest('/conversations', {
        method: 'POST',
        body: JSON.stringify({
          category_id: domainId || 'general',
          title: `${(domainId || 'General').toUpperCase()} Assistant`,
          language: state.activeLanguage
        })
      });

      if (convRes && convRes.success) {
        state.currentConversationId = convRes.conversation.id;
      }
    } catch (err) {
      console.warn('Using offline conversation state');
      state.currentConversationId = 'conv_local_' + Date.now();
    }

    if (initialPrompt) {
      const transcriptEl = document.getElementById('orb-transcript-text');
      if (transcriptEl) transcriptEl.innerText = `"${initialPrompt}"`;
      handleUserSpokenMessage(initialPrompt);
    }
  }

  async function handleUserSpokenMessage(text) {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();
    updateVoiceStatus('Understanding request...', 'bg-indigo-600 text-white');

    const activeLang = state.activeLanguage || localStorage.getItem('kv_lang') || 'English';

    // Update Screen 4 Orb view with user's words
    const transcriptEl = document.getElementById('orb-transcript-text');
    if (transcriptEl) transcriptEl.innerText = `"${cleanText}"`;

    // 1. First attempt backend AI conversation (for online server environments)
    let handledByBackend = false;
    try {
      if (!state.currentConversationId) {
        const cRes = await apiRequest('/conversations', {
          method: 'POST',
          body: JSON.stringify({ category_id: state.currentDomain || 'general', language: activeLang })
        });
        if (cRes && cRes.conversation) {
          state.currentConversationId = cRes.conversation.id;
        }
      }

      if (state.currentConversationId) {
        const msgRes = await apiRequest(`/conversations/${state.currentConversationId}/messages`, {
          method: 'POST',
          body: JSON.stringify({ content: cleanText, input_type: 'voice' })
        });

        const replyContent = msgRes?.replyText || msgRes?.assistantMessage?.content || 'I have noted your request.';

        if (replyContent) {
          handledByBackend = true;
          updateVoiceStatus('KaryaVaani Responding...', 'bg-teal-600 text-white');

          // Render in message stream (Screen 5)
          renderMessageInStream('user', cleanText);
          renderMessageInStream('assistant', replyContent);

          // Render response directly on Screen 4 Orb view
          if (transcriptEl) {
            transcriptEl.innerText = `"${replyContent}"`;
          }

          // Audio speech feedback in user's language
          if (window.speakText) {
            window.speakText(replyContent, activeLang);
          }

          if (msgRes.previewReady && msgRes.preview) {
            state.currentPreview = msgRes.preview;
            populatePreviewScreen(msgRes.preview);
            setTimeout(() => {
              window.navigateScreen(6);
            }, 2500);
          }
          return;
        }
      }
    } catch (backendErr) {
      console.warn('Backend call failed, using client Gemini AI engine fallback:', backendErr);
    }

    // 2. Client-side Multilingual Gemini Conversational AI Brain (Works 100% Offline in APK!)
    try {
      const geminiEngine = window.generateGeminiAIResponse;
      const aiReply = typeof geminiEngine === 'function' 
        ? geminiEngine(cleanText, activeLang)
        : {
            displayText: `I have noted your request: "${cleanText}". KaryaVaani is processing this in ${activeLang}.`,
            speechText: `I have processed your request: ${cleanText}`,
            preview: null
          };

      updateVoiceStatus('KaryaVaani Responding...', 'bg-teal-600 text-white');

      // Add to conversation stream (Screen 5)
      renderMessageInStream('user', cleanText);
      renderMessageInStream('assistant', aiReply.displayText);

      // Render on Screen 4
      if (transcriptEl) {
        transcriptEl.innerText = `"${aiReply.displayText}"`;
      }

      // Spoken voice playback in selected language
      if (window.speakText) {
        window.speakText(aiReply.speechText || aiReply.displayText, activeLang);
      }

      // Populate structured request preview if actionable
      if (aiReply.preview) {
        state.currentPreview = aiReply.preview;
        populatePreviewScreen(aiReply.preview);
        setTimeout(() => {
          window.navigateScreen(6);
        }, 2500);
      }

    } catch (engineErr) {
      console.error('Gemini engine error:', engineErr);
      updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
    }
  }

  function renderMessageInStream(sender, content) {
    const stream = document.getElementById('conversation-stream');
    if (!stream) return;

    if (sender === 'user') {
      const userBubble = document.createElement('div');
      userBubble.className = 'flex flex-col items-end stagger-2';
      userBubble.innerHTML = `
        <div class="bg-purple-700 text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] text-xs shadow-sm">
          "${content}"
        </div>
        <span class="text-[9px] text-slate-400 mt-1 flex items-center gap-1">🎙️ Voice Input • Just now</span>
      `;
      stream.appendChild(userBubble);
    } else {
      const aiBubble = document.createElement('div');
      aiBubble.className = 'flex flex-col items-start stagger-3';
      aiBubble.innerHTML = `
        <div class="glass-card p-3 rounded-2xl rounded-tl-none max-w-[90%] text-xs space-y-2">
          <div class="flex items-center gap-1.5 text-[10px] font-bold text-purple-800">
            <span class="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[8px]">KV</span>
            KaryaVaani
          </div>
          <p class="text-slate-800 leading-relaxed">${content}</p>
          <div class="flex items-center gap-2">
            <button onclick="window.speakText('${content.replace(/'/g, "\\'")}');" class="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full hover:bg-purple-100">
              <span>🔊 Listen</span>
            </button>
            ${state.currentPreview ? `
              <button onclick="window.navigateScreen(6);" class="inline-flex items-center gap-1 text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full hover:bg-teal-100">
                <span>📄 Review Form ›</span>
              </button>
            ` : ''}
          </div>
        </div>
      `;
      stream.appendChild(aiBubble);
    }

    // Scroll conversation container to bottom
    const container = document.getElementById('screen-canvas');
    if (container) container.scrollTop = container.scrollHeight;
  }

  function populatePreviewScreen(preview) {
    const card = document.querySelector('#app-screen-6 .glass-card.space-y-2\\.5');
    if (!card) return;

    let fieldsHtml = '';
    for (const f of preview.fields || []) {
      fieldsHtml += `
        <div class="subtle-card p-3">
          <div class="text-[10px] font-bold text-slate-400 uppercase">${f.label}</div>
          <div class="font-bold ${f.key === 'category' ? 'text-purple-800' : 'text-slate-800'} mt-0.5">${f.value}</div>
        </div>
      `;
    }
    card.innerHTML = fieldsHtml;

    // Update spoken verification readback button
    const speakBtn = document.querySelector('#app-screen-6 button[onclick*="speakText"]');
    if (speakBtn && preview.spokenSummary) {
      speakBtn.setAttribute('onclick', `window.playHapticChime('tap'); window.speakText('${preview.spokenSummary.replace(/'/g, "\\'")}');`);
    }
  }

  // --- 5. EXPLICIT CONFIRMATION & CONSENT ---
  async function submitConfirmedRequest(confirmationMethod = 'tap') {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }

    try {
      // 1. Create request record in database if not created yet
      let reqId = state.currentRequestId;
      if (!reqId) {
        const createRes = await apiRequest('/requests', {
          method: 'POST',
          body: JSON.stringify({
            conversation_id: state.currentConversationId,
            category_id: state.currentPreview?.categoryId || 'civic',
            service_type: state.currentPreview?.serviceType || 'Streetlight Repair Complaint',
            title: state.currentPreview?.title || 'Streetlight Repair Complaint',
            description: state.currentPreview?.description || 'Reported via KaryaVaani Voice Assistant',
            location: state.currentPreview?.location || 'Indiranagar Ward 14',
            priority: state.currentPreview?.priority || 'medium',
            fields: state.currentPreview?.fields || []
          })
        });

        if (createRes.success) {
          reqId = createRes.request.id;
          state.currentRequestId = reqId;
        }
      }

      // 2. Explicit User Confirmation API
      const confirmRes = await apiRequest(`/requests/${reqId}/confirm`, {
        method: 'POST',
        body: JSON.stringify({ confirmation_method: confirmationMethod })
      });

      if (confirmRes.success) {
        // Update Screen 8 with real tracking number and status
        updateLiveTrackingScreen(confirmRes.request, confirmRes.history);
        window.triggerSubmissionCelebration();
        loadMyRequests(); // refresh requests list in background
      }
    } catch (err) {
      console.error('Confirmation error:', err);
      // Still celebrate and show tracking demo in case of network constraint
      window.triggerSubmissionCelebration();
    }
  }

  function startCountdownTimer() {
    state.countdownSeconds = 5;
    const timerEl = document.getElementById('countdown-timer');
    if (timerEl) timerEl.innerText = '5s';

    if (state.countdownTimer) clearInterval(state.countdownTimer);

    state.countdownTimer = setInterval(() => {
      state.countdownSeconds--;
      if (timerEl) timerEl.innerText = `${state.countdownSeconds}s`;

      if (state.countdownSeconds <= 0) {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
        submitConfirmedRequest('auto_timer');
      }
    }, 1000);
  }

  function updateLiveTrackingScreen(request, history) {
    if (!request) return;

    // Update tracking number
    const refBadge = document.querySelector('#app-screen-8 .text-base.font-black.text-slate-900');
    if (refBadge) refBadge.innerText = request.tracking_number;

    const divLabel = document.querySelector('#app-screen-8 .text-\\[10px\\].text-slate-500.mt-1');
    if (divLabel) divLabel.innerText = `${request.location || 'Local Ward'} • Assigned to Municipal Division`;

    // Update speak status button
    const speakBtn = document.querySelector('#app-screen-8 button[title="Listen Status"]');
    if (speakBtn) {
      speakBtn.setAttribute(
        'onclick',
        `window.playHapticChime('tap'); window.speakText('Your request ${request.tracking_number} has been registered and is currently acknowledged.');`
      );
    }
  }

  // --- 6. MY REQUESTS REPOSITORY ---
  async function loadMyRequests(filter = 'all') {
    try {
      const data = await apiRequest(`/requests?status=${filter}`);
      if (!data.success) return;

      const container = document.querySelector('#app-screen-9 .space-y-2\\.5');
      if (!container) return;

      if (data.requests.length === 0) {
        container.innerHTML = `
          <div class="glass-card p-6 text-center text-slate-400 text-xs">
            No requests found in this category.
          </div>
        `;
        return;
      }

      let html = '';
      for (const req of data.requests) {
        const badgeColor = req.status === 'acknowledged' ? 'bg-purple-100 text-purple-800'
          : req.status === 'resolved' ? 'bg-slate-100 text-slate-700'
          : req.status === 'draft' ? 'bg-amber-100 text-amber-800'
          : 'bg-teal-100 text-teal-800';

        html += `
          <div onclick="window.playHapticChime('tap'); window.openRequestTracking('${req.id}');" class="glass-card p-3 cursor-pointer hover:border-purple-300 transition">
            <div class="flex justify-between items-start">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColor}">${req.status.toUpperCase()}</span>
              <span class="text-[10px] text-slate-400">${new Date(req.created_at).toLocaleDateString()}</span>
            </div>
            <div class="text-xs font-extrabold text-slate-800 mt-1">${req.title}</div>
            <div class="text-[10px] text-slate-500">${req.location || 'Local Division'} • ${req.tracking_number}</div>
          </div>
        `;
      }
      container.innerHTML = html;
    } catch (err) {
      console.warn('Could not load live requests:', err);
    }
  }

  async function openRequestTracking(requestId) {
    try {
      const data = await apiRequest(`/requests/${requestId}`);
      if (data.success) {
        updateLiveTrackingScreen(data.request, data.history);
        window.navigateScreen(8);
      }
    } catch (e) {
      window.navigateScreen(8);
    }
  }

  // --- 7. DAILY ACTIVITIES & REMINDERS ---
  async function loadDailyActivities() {
    try {
      const data = await apiRequest('/activities');
      if (!data.success || !data.activities.length) return;

      // Ensure dots reflect number of pages
      const pages = Math.ceil(data.activities.length / 2);
      if (window.updateActivitiesDots) window.updateActivitiesDots(0);
    } catch (e) {
      // Keep static defaults
    }
  }

  async function toggleActivityCheck(activityId, checkboxEl) {
    try {
      await apiRequest(`/activities/${activityId}/toggle`, { method: 'PATCH' });
    } catch (e) {
      console.warn('Toggle saved locally');
    }
  }

  // --- 8. UNIVERSAL KNOWLEDGE HUB Q&A ---
  async function handleKnowledgeSearch(query) {
    if (!query || !query.trim()) return;

    try {
      const data = await apiRequest('/knowledge/ask', {
        method: 'POST',
        body: JSON.stringify({ query: query.trim(), language: state.activeLanguage })
      });

      if (data.success && data.result) {
        const titleEl = document.getElementById('qa-topic-title');
        const bodyEl = document.getElementById('qa-topic-body');
        if (titleEl) titleEl.innerText = data.result.title;
        if (bodyEl) bodyEl.innerText = data.result.body;

        if (window.speakText) {
          window.speakText(`${data.result.title}. ${data.result.body}`);
        }
      }
    } catch (e) {
      console.warn('Using client fallback knowledge answers');
    }
  }

  // --- 9. PUBLIC API EXPORTS (ATTACHED TO WINDOW) ---
  window.KaryaVaaniApp = {
    state,
    ensureSession,
    setSession,
    clearSession,
    startDomainFlow,
    LiveVoiceClient,
    startLiveVoiceCapture,
    stopLiveVoiceCapture,
    handleUserSpokenMessage,
    submitConfirmedRequest,
    startCountdownTimer,
    loadMyRequests,
    openRequestTracking,
    toggleActivityCheck,
    handleKnowledgeSearch,
    loginWithCredentials,
    registerNewAccount,
    loginWithGoogle
  };

  // Wire up Screen 7 entrance to start the countdown timer
  const origNav = window.navigateScreen;
  window.navigateScreen = function (targetNum, dir) {
    if (origNav) origNav(targetNum, dir);
    state.currentScreen = targetNum;

    if (targetNum === 7) {
      startCountdownTimer();
    } else if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }

    if (targetNum === 9) {
      loadMyRequests();
    }
  };

  // Clean domain flow launchers without hardcoded suggestions (starts live listening for the user)
  window.startCivicFlow = () => { startDomainFlow('civic'); startLiveVoiceCapture(); };
  window.startHealthFlow = () => { startDomainFlow('health'); startLiveVoiceCapture(); };
  window.startKisanFlow = () => { startDomainFlow('kisan'); startLiveVoiceCapture(); };
  window.startEducationFlow = () => { startDomainFlow('education'); startLiveVoiceCapture(); };
  window.startBusinessFlow = () => { startDomainFlow('business'); startLiveVoiceCapture(); };
  window.startLegalFlow = () => { startDomainFlow('legal'); startLiveVoiceCapture(); };
  window.startJobsFlow = () => { startDomainFlow('jobs'); startLiveVoiceCapture(); };
  window.startBankingFlow = () => { startDomainFlow('money'); startLiveVoiceCapture(); };
  window.startTransitFlow = () => { startDomainFlow('transit'); startLiveVoiceCapture(); };
  window.startUtilityFlow = () => { startDomainFlow('utilities'); startLiveVoiceCapture(); };

  window.openRequestTracking = openRequestTracking;

  // Intercept Screen 7 confirmation button
  window.triggerSubmissionCelebration = function () {
    window.playHapticChime('success');
    window.navigateScreen(8);
    if (window.launchConfetti) window.launchConfetti();
  };

  // Override askCustomKnowledgeQuestion to use backend API
  const origAsk = window.askCustomKnowledgeQuestion;
  window.askCustomKnowledgeQuestion = function () {
    const input = document.getElementById('knowledge-query-input');
    if (input && input.value) {
      handleKnowledgeSearch(input.value);
    } else if (origAsk) {
      origAsk();
    }
  };

  // Initialize on page load
  window.addEventListener('DOMContentLoaded', () => {
    ensureSession();
    loadDailyActivities();
    loadMyRequests();
  });

})();
