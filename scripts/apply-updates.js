const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1. Update font size
indexHtml = indexHtml.replace('--base-font-size: 14px;', '--base-font-size: 15px;');

// 2. Update media query for native mobile
const oldMedia = `    /* Native Mobile Viewport (Real Mobile Screens <= 640px) */
    @media (max-width: 640px) {
      body {
        padding: 0 !important;
        margin: 0 !important;
      }
      header {
        padding: 10px 14px 6px 14px !important;
        margin-bottom: 0 !important;
      }
      #device-frame {
        width: 100vw !important;
        max-width: 100vw !important;
        height: 100vh !important;
        height: 100dvh !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        border: none !important;
      }
      .ios-status-bar {
        padding: 8px 16px 0 16px !important;
      }
      .screen-container {
        padding: 0 14px 0 14px !important;
      }
      #confettiCanvas {
        width: 100% !important;
        height: 100% !important;
      }
    }`;

const newMedia = `    /* Native Mobile Viewport (Real Mobile Screens <= 640px) */
    @media (max-width: 640px) {
      body {
        padding: 0 !important;
        margin: 0 !important;
        font-size: 15px !important;
      }
      header {
        padding: 10px 14px 6px 14px !important;
        margin-bottom: 0 !important;
      }
      #device-frame {
        width: 100vw !important;
        max-width: 100vw !important;
        height: 100vh !important;
        height: 100dvh !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        border: none !important;
        margin: 0 !important;
      }
      .ios-status-bar {
        padding: 8px 16px 0 16px !important;
      }
      .screen-container {
        padding: 0 14px 0 14px !important;
      }
      #confettiCanvas {
        width: 100% !important;
        height: 100% !important;
      }
      #universal-services-grid > .svc-card {
        min-height: 112px !important;
        padding: 12px !important;
      }
      #daily-activities-grid > div {
        min-height: 108px !important;
        padding: 12px !important;
      }
    }`;

indexHtml = indexHtml.replace(oldMedia, newMedia);

// 3. Replace drawer items with the 8 custom sliced icons
const oldDrawerList = `      <!-- Drawer Nav List -->
      <div class="py-3 space-y-1 flex-1 overflow-y-auto no-scrollbar">
        <!-- 1. Categories / Domains -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(3);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">🗂️</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-categories">Categories</span>
        </button>

        <!-- 2. Wallet & Requests -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(9);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">📋</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-wallet">My Requests</span>
        </button>

        <!-- 3. Voice Assistant -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(4);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">🎙️</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-voice">Voice Assistant</span>
        </button>

        <!-- 4. Universal Knowledge Hub -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(11);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">🧠</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-blog">Knowledge Hub</span>
        </button>

        <!-- 5. Daily Activities -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(3); setTimeout(function() { var el = document.getElementById('daily-activities-container'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 200);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">📅</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-loyalty">Daily Activities</span>
        </button>

        <!-- 6. About (EXPLICIT USER REQUIREMENT: label name "About") -->
        <button onclick="playHapticChime('tap'); openAboutModal();" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">🌟</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-about">About</span>
          <span class="text-[9px] font-bold text-amber-300 bg-amber-900/60 px-1.5 py-0.2 rounded">App</span>
        </button>

        <!-- 7. Account Details -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(10);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">👤</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-account">Account Details</span>
        </button>

        <!-- 8. Help & Support -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); openEmergencyModal();" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <span class="text-base">❤️</span>
          <span class="text-xs font-bold flex-1" id="drawer-item-help">Help & Support</span>
        </button>
      </div>`;

const newDrawerList = `      <!-- Drawer Nav List -->
      <div class="py-3 space-y-1 flex-1 overflow-y-auto no-scrollbar">
        <!-- 1. Categories / Domains -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(3);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-1-folder.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Categories">
          <span class="text-xs font-bold flex-1" id="drawer-item-categories">Categories</span>
        </button>

        <!-- 2. Wallet & Requests -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(9);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-2-clipboard.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Requests">
          <span class="text-xs font-bold flex-1" id="drawer-item-wallet">My Requests</span>
        </button>

        <!-- 3. Voice Assistant -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(4);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-3-mic.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Voice">
          <span class="text-xs font-bold flex-1" id="drawer-item-voice">Voice Assistant</span>
        </button>

        <!-- 4. Universal Knowledge Hub -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(11);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-4-brain.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Knowledge">
          <span class="text-xs font-bold flex-1" id="drawer-item-blog">Knowledge Hub</span>
        </button>

        <!-- 5. Daily Activities -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(3); setTimeout(function() { var el = document.getElementById('daily-activities-container'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 200);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-5-calendar.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Activities">
          <span class="text-xs font-bold flex-1" id="drawer-item-loyalty">Daily Activities</span>
        </button>

        <!-- 6. About -->
        <button onclick="playHapticChime('tap'); openAboutModal();" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-6-star.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="About">
          <span class="text-xs font-bold flex-1" id="drawer-item-about">About</span>
          <span class="text-[9px] font-bold text-amber-300 bg-amber-900/60 px-1.5 py-0.2 rounded">App</span>
        </button>

        <!-- 7. Account Details -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); navigateScreen(10);" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-7-profile.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Account">
          <span class="text-xs font-bold flex-1" id="drawer-item-account">Account Details</span>
        </button>

        <!-- 8. Help & Support -->
        <button onclick="playHapticChime('tap'); closeSideDrawer(); openEmergencyModal();" class="w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 hover:text-white transition text-left">
          <img src="menu-icon-8-heart.png" class="w-5 h-5 object-contain flex-shrink-0 drop-shadow-sm" alt="Help">
          <span class="text-xs font-bold flex-1" id="drawer-item-help">Help & Support</span>
        </button>
      </div>`;

indexHtml = indexHtml.replace(oldDrawerList, newDrawerList);

// 4. Screen 4 Orb and Suggestions removal
const oldScreen4Orb = `        <!-- 3D Canvas Orb Centerpiece -->
        <div class="my-auto flex flex-col items-center justify-center relative py-2 stagger-2">
          <div class="relative w-64 h-64 flex items-center justify-center cursor-pointer group" onclick="playHapticChime('orb'); toggleVoiceStateCycle();" title="Tap to interact with orb">
            <canvas id="activeOrbCanvas" width="560" height="560" class="w-64 h-64 drop-shadow-2xl group-hover:scale-105 transition duration-300"></canvas>
          </div>

          <!-- Dynamic Voice State Readout -->
          <div class="mt-3 text-center space-y-1 stagger-3">
            <div id="orb-status-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
              <span class="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
              <span id="orb-status-text">Listening to you...</span>
            </div>
            <p id="orb-transcript-text" class="text-xs text-slate-600 font-medium px-4 italic leading-relaxed min-h-[32px]">
              "There is a broken streetlight near my house. I want to report it."
            </p>
          </div>`;

const newScreen4Orb = `        <!-- 3D Canvas Orb Centerpiece -->
        <div class="my-auto flex flex-col items-center justify-center relative py-2 stagger-2">
          <div class="relative w-64 h-64 flex items-center justify-center cursor-pointer group" onclick="playHapticChime('orb'); toggleVoiceListening();" title="Tap to speak with KaryaVaani">
            <canvas id="activeOrbCanvas" width="560" height="560" class="w-64 h-64 drop-shadow-2xl group-hover:scale-105 transition duration-300"></canvas>
          </div>

          <!-- Dynamic Voice State Readout -->
          <div class="mt-3 text-center space-y-1 stagger-3">
            <div id="orb-status-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold cursor-pointer" onclick="toggleVoiceListening();">
              <span class="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
              <span id="orb-status-text">Tap the orb and speak</span>
            </div>
            <p id="orb-transcript-text" class="text-xs text-slate-600 font-medium px-4 italic leading-relaxed min-h-[32px]">
              "Tap the orb and speak about anything..."
            </p>
          </div>`;

indexHtml = indexHtml.replace(oldScreen4Orb, newScreen4Orb);

// 5. In startCivicFlow, remove streetlight text from orb transcript
indexHtml = indexHtml.replace(
  `document.getElementById('orb-transcript-text').innerText = "\\"There is a broken streetlight near my house. I want to report it.\\"";`,
  `document.getElementById('orb-transcript-text').innerText = "\\"Tap the orb and describe your civic issue...\\"";`
);

// 6. Update speakText function to use AndroidBridge.speak if running in Android app
const oldSpeakText = `    // 3. LIVE WEB SPEECH SYNTHESIS (Natural TTS Audio Readback)
    function speakText(text) {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      const currentLang = localStorage.getItem('kv_lang') || 'English';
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
      utterance.lang = langMap[currentLang] || 'en-IN';
      window.speechSynthesis.speak(utterance);
    }`;

const newSpeakText = `    // 3. LIVE MULTILINGUAL SPEECH SYNTHESIS (Android Native TTS + WebSpeech Fallback)
    function speakText(text, customLang) {
      if (!text) return;
      const currentLang = customLang || localStorage.getItem('kv_lang') || 'English';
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
      const bcp = langMap[currentLang] || 'en-IN';

      // 1. Android native TTS via AndroidBridge
      if (window.AndroidBridge && typeof window.AndroidBridge.speak === 'function') {
        try {
          window.AndroidBridge.speak(text, bcp);
          return;
        } catch (e) {
          console.warn('AndroidBridge speak error:', e);
        }
      }

      // 2. Web Speech API (Browser fallback)
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.05;
        utterance.lang = bcp;
        window.speechSynthesis.speak(utterance);
      } catch (e) {}
    }
    window.speakText = speakText;

    // Native Speech Callbacks & Controls
    window.onNativeSpeechStart = function() {
      if (window.KaryaVaaniApp && window.KaryaVaaniApp.state) {
        window.KaryaVaaniApp.state.isListening = true;
      }
      const activeLang = localStorage.getItem('kv_lang') || 'English';
      const statusTexts = {
        English: 'Listening to you...',
        Hindi: 'आपकी आवाज़ सुन रहे हैं...',
        Telugu: 'మీ మాటలు వింటున్నాము...',
        Tamil: 'உங்களைக் கேட்கிறோம்...',
        Kannada: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸುತ್ತಿದ್ದೇವೆ...',
        Malayalam: 'ശ്രദ്ധിച്ചു കേൾക്കുന്നു...',
        Bengali: 'আপনার কথা শুনছি...',
        Marathi: 'तुमचा आवाज ऐकत आहोत...'
      };
      const statusEl = document.getElementById('orb-status-text');
      const badgeEl = document.getElementById('orb-status-badge');
      if (statusEl) statusEl.innerText = statusTexts[activeLang] || 'Listening to you...';
      if (badgeEl) badgeEl.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white';
    };

    window.onNativeSpeechPartial = function(partialText) {
      const transcriptEl = document.getElementById('orb-transcript-text');
      if (transcriptEl && partialText) {
        transcriptEl.innerText = '"' + partialText + '"';
      }
    };

    window.onNativeSpeechResult = function(finalText) {
      if (window.KaryaVaaniApp && window.KaryaVaaniApp.state) {
        window.KaryaVaaniApp.state.isListening = false;
      }
      const transcriptEl = document.getElementById('orb-transcript-text');
      if (transcriptEl && finalText) {
        transcriptEl.innerText = '"' + finalText + '"';
      }
      if (finalText && finalText.trim()) {
        if (window.KaryaVaaniApp && typeof window.KaryaVaaniApp.handleUserSpokenMessage === 'function') {
          window.KaryaVaaniApp.handleUserSpokenMessage(finalText.trim());
        }
      }
    };

    window.onNativeSpeechError = function(err) {
      if (window.KaryaVaaniApp && window.KaryaVaaniApp.state) {
        window.KaryaVaaniApp.state.isListening = false;
      }
      const statusEl = document.getElementById('orb-status-text');
      const badgeEl = document.getElementById('orb-status-badge');
      if (statusEl) statusEl.innerText = 'Tap orb to speak';
      if (badgeEl) badgeEl.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800';
    };

    window.onNativeSpeechEnd = function() {
      if (window.KaryaVaaniApp && window.KaryaVaaniApp.state) {
        window.KaryaVaaniApp.state.isListening = false;
      }
    };

    function toggleVoiceListening() {
      playHapticChime('orb');
      const isListening = window.KaryaVaaniApp && window.KaryaVaaniApp.state && window.KaryaVaaniApp.state.isListening;
      if (isListening) {
        if (window.KaryaVaaniApp && typeof window.KaryaVaaniApp.stopLiveVoiceCapture === 'function') {
          window.KaryaVaaniApp.stopLiveVoiceCapture();
        }
        const statusEl = document.getElementById('orb-status-text');
        const badgeEl = document.getElementById('orb-status-badge');
        if (statusEl) statusEl.innerText = 'Tap orb to speak';
        if (badgeEl) badgeEl.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800';
      } else {
        if (window.KaryaVaaniApp && typeof window.KaryaVaaniApp.startLiveVoiceCapture === 'function') {
          window.KaryaVaaniApp.startLiveVoiceCapture();
        } else {
          simulateSpeechRecognition();
        }
      }
    }
    window.toggleVoiceListening = toggleVoiceListening;`;

indexHtml = indexHtml.replace(oldSpeakText, newSpeakText);

// 7. Include gemini-ai-engine.js in script tags
const oldScripts = `  <!-- KaryaVaani Pure Multilingual Localization Engine -->
  <script src="translations.js"></script>
  <!-- KaryaVaani Master Application Client Controller -->
  <script src="app.js"></script>`;

const newScripts = `  <!-- KaryaVaani Pure Multilingual Localization Engine -->
  <script src="translations.js"></script>
  <!-- KaryaVaani Multilingual Conversational AI Brain -->
  <script src="gemini-ai-engine.js"></script>
  <!-- KaryaVaani Master Application Client Controller -->
  <script src="app.js"></script>`;

indexHtml = indexHtml.replace(oldScripts, newScripts);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Successfully updated index.html!');
