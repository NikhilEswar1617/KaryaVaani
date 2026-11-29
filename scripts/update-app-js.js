const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// 1. Replace startLiveVoiceCapture and remove simulateFallbackSpeech
const oldVoiceSection = `  function startLiveVoiceCapture() {
    if (!state.recognition) {
      state.recognition = initSpeechRecognition();
    }

    if (state.recognition) {
      try {
        state.recognition.start();
        return;
      } catch (e) {
        console.warn('Recognition already started or restarting');
      }
    }

    // Fallback simulation when mic is unavailable or blocked in iframe
    simulateFallbackSpeech();
  }

  function updateVoiceStatus(text, badgeClass) {
    const statusText = document.getElementById('orb-status-text');
    const badge = document.getElementById('orb-status-badge');
    if (statusText) statusText.innerText = text;
    if (badge) badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ' + badgeClass;
  }

  function simulateFallbackSpeech() {
    updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white');
    const samples = [
      "There is a broken streetlight near my house on Main Road Indiranagar.",
      "I want to book an eye doctor appointment at AIIMS hospital.",
      "What are the today's wheat mandi rates in Madhya Pradesh?",
      "Add sales record: Ramesh paid ₹1,200 for grocery, Suresh owes ₹450 udhar.",
      "Tell me government post-matric scholarship eligibility criteria."
    ];
    const picked = samples[Math.floor(Math.random() * samples.length)];

    setTimeout(() => {
      const transcriptEl = document.getElementById('orb-transcript-text');
      if (transcriptEl) transcriptEl.innerText = \`"\${picked}"\`;
      updateVoiceStatus('Understanding request...', 'bg-indigo-600 text-white');
    }, 1200);

    setTimeout(() => {
      handleUserSpokenMessage(picked);
    }, 2400);
  }`;

const newVoiceSection = `  function startLiveVoiceCapture() {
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
        updateVoiceStatus('Listening to you...', 'bg-purple-600 text-white');
        window.AndroidBridge.startVoiceRecognition(bcpTag);
        return;
      } catch (e) {
        console.warn('AndroidBridge voice recognition error:', e);
      }
    }

    // 2. Web Speech API (Chrome / Edge / Safari)
    if (!state.recognition) {
      state.recognition = initSpeechRecognition();
    }

    if (state.recognition) {
      try {
        state.recognition.lang = bcpTag;
        state.recognition.start();
        return;
      } catch (e) {
        console.warn('Recognition already started or restarting');
      }
    }

    // 3. Fallback when microphone is not permitted
    updateVoiceStatus('Tap orb to speak', 'bg-purple-100 text-purple-800');
  }

  function stopLiveVoiceCapture() {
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
    state.isListening = false;
  }

  function updateVoiceStatus(text, badgeClass) {
    const statusText = document.getElementById('orb-status-text');
    const badge = document.getElementById('orb-status-badge');
    if (statusText) statusText.innerText = text;
    if (badge) badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ' + badgeClass;
  }`;

appJs = appJs.replace(oldVoiceSection, newVoiceSection);

// 2. Update handleUserSpokenMessage to integrate Gemini Conversational AI Brain
const oldHandleSpoken = `  async function handleUserSpokenMessage(text) {
    updateVoiceStatus('Understanding request...', 'bg-indigo-600 text-white');

    // Ensure we have an active conversation
    if (!state.currentConversationId) {
      try {
        const cRes = await apiRequest('/conversations', {
          method: 'POST',
          body: JSON.stringify({ category_id: 'civic', language: state.activeLanguage })
        });
        state.currentConversationId = cRes.conversation.id;
      } catch (e) {
        state.currentConversationId = 'conv_fallback_' + Date.now();
      }
    }

    try {
      const msgRes = await apiRequest(\`/conversations/\${state.currentConversationId}/messages\`, {
        method: 'POST',
        body: JSON.stringify({ content: text, input_type: 'voice' })
      });

      updateVoiceStatus('KaryaVaani Responding...', 'bg-teal-600 text-white');

      // Update Screen 5 message stream
      renderMessageInStream('user', text);
      renderMessageInStream('assistant', msgRes.assistantMessage?.content || 'I have noted your request.');

      // Spoken TTS feedback
      const spokenText = msgRes.assistantMessage?.content || 'I have processed your request.';
      if (window.speakText) window.speakText(spokenText);

      // If structured preview is ready
      if (msgRes.previewReady && msgRes.preview) {
        state.currentPreview = msgRes.preview;
        populatePreviewScreen(msgRes.preview);

        setTimeout(() => {
          window.navigateScreen(5);
        }, 1500);
      } else if (msgRes.clarificationQuestion) {
        // Needs follow-up question
        setTimeout(() => {
          window.navigateScreen(5);
        }, 1500);
      }
    } catch (err) {
      console.error('Conversation processing error:', err);
      updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
    }
  }`;

const newHandleSpoken = `  async function handleUserSpokenMessage(text) {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();
    updateVoiceStatus('Understanding request...', 'bg-indigo-600 text-white');

    const activeLang = state.activeLanguage || localStorage.getItem('kv_lang') || 'English';

    // 1. First attempt backend AI conversation (for online server environments)
    let handledByBackend = false;
    try {
      if (!state.currentConversationId) {
        const cRes = await apiRequest('/conversations', {
          method: 'POST',
          body: JSON.stringify({ category_id: 'civic', language: activeLang })
        });
        if (cRes && cRes.conversation) {
          state.currentConversationId = cRes.conversation.id;
        }
      }

      if (state.currentConversationId) {
        const msgRes = await apiRequest(\`/conversations/\${state.currentConversationId}/messages\`, {
          method: 'POST',
          body: JSON.stringify({ content: cleanText, input_type: 'voice' })
        });

        if (msgRes && msgRes.assistantMessage && msgRes.assistantMessage.content) {
          handledByBackend = true;
          updateVoiceStatus('KaryaVaani Responding...', 'bg-teal-600 text-white');

          // Render in message stream
          renderMessageInStream('user', cleanText);
          renderMessageInStream('assistant', msgRes.assistantMessage.content);

          // Audio speech feedback in user's language
          if (window.speakText) window.speakText(msgRes.assistantMessage.content, activeLang);

          if (msgRes.previewReady && msgRes.preview) {
            state.currentPreview = msgRes.preview;
            populatePreviewScreen(msgRes.preview);
          }

          setTimeout(() => {
            window.navigateScreen(5);
          }, 1200);
          return;
        }
      }
    } catch (backendErr) {
      // Backend not available (standard for offline Android APK)
    }

    // 2. Client-side Multilingual Gemini Conversational AI Brain (Works 100% Offline in APK!)
    try {
      const geminiEngine = window.generateGeminiAIResponse;
      const aiReply = typeof geminiEngine === 'function' 
        ? geminiEngine(cleanText, activeLang)
        : {
            displayText: \`I have noted your request: "\${cleanText}". KaryaVaani is processing this in \${activeLang}.\`,
            speechText: \`I have processed your request: \${cleanText}\`,
            preview: null
          };

      updateVoiceStatus('KaryaVaani Responding...', 'bg-teal-600 text-white');

      // Add to conversation stream (Screen 5)
      renderMessageInStream('user', cleanText);
      renderMessageInStream('assistant', aiReply.displayText);

      // Spoken voice playback in selected language
      if (window.speakText) {
        window.speakText(aiReply.speechText, activeLang);
      }

      // Populate structured request preview if actionable
      if (aiReply.preview) {
        state.currentPreview = aiReply.preview;
        populatePreviewScreen(aiReply.preview);
      }

      // Navigate to conversation view
      setTimeout(() => {
        window.navigateScreen(5);
      }, 1200);

    } catch (engineErr) {
      console.error('Gemini engine error:', engineErr);
      updateVoiceStatus('Tap the orb and speak', 'bg-purple-100 text-purple-800');
    }
  }`;

appJs = appJs.replace(oldHandleSpoken, newHandleSpoken);

// 3. Export stopLiveVoiceCapture
appJs = appJs.replace('startLiveVoiceCapture,', 'startLiveVoiceCapture,\n    stopLiveVoiceCapture,');

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Successfully updated app.js!');
`;

fs.writeFileSync('scripts/update-app-js.js', updateAppJsCode, 'utf8');
