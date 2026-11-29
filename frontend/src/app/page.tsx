"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Mic, Home, Compass, ClipboardList, User, X, Check, Menu } from "lucide-react";
import {
  voiceAgent,
  SUPPORTED_LANGUAGES,
  type IndicLanguage,
  type VoiceState,
  type AIResponseData,
} from "../services/voiceAgentService";

export default function KaryaVaaniWeb() {
  const [activeTab, setActiveTab] = useState<"voice" | "home" | "knowledge" | "requests" | "profile" | "voiceSettings">("voice");
  const [activeLanguage, setActiveLanguage] = useState<string>("English");
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [voiceState, setVoiceState] = useState<VoiceState>("IDLE");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("Tap to Speak");
  const [interimText, setInterimText] = useState("");
  const [aiResponse, setAiResponse] = useState("Welcome to KaryaVaani. Please speak what you need assistance with.");
  const [aiEngineSource, setAiEngineSource] = useState<"gemini" | "offline_fallback">("gemini");
  const [aiEngineProvider, setAiEngineProvider] = useState<string>("Google Gemini 1.5 Flash");
  const [activeDraftPreview, setActiveDraftPreview] = useState<AIResponseData["preview"] | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  // Multi-user authentication state
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; city: string }>({
    id: "usr_citizen_001",
    name: "Citizen",
    email: "citizen@karyavaani.in",
    city: "India"
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");

  const currentLangConfig = voiceAgent.getLanguageConfig(activeLanguage);
  const isHindi = activeLanguage === "Hindi";
  const isListening = voiceState === "LISTENING";

  const speakCurrentResponse = () => {
    const res = voiceAgent.speak(aiResponse, activeLanguage);
    if (!res.spoken && res.notice) {
      setVoiceNotice(res.notice);
    } else {
      setVoiceNotice(null);
    }
  };

  const speakText = (text: string) => {
    const res = voiceAgent.speak(text, activeLanguage);
    if (!res.spoken && res.notice) {
      setVoiceNotice(res.notice);
    } else {
      setVoiceNotice(null);
    }
  };

  const handleSelectLanguage = (langName: string) => {
    setActiveLanguage(langName);
    setShowLanguageModal(false);
    
    let welcome = `Welcome to KaryaVaani. Please speak what you need assistance with.`;
    let tapText = "Tap to Speak";
    if (langName === "Hindi") {
      welcome = "कार्यवाणी में आपका स्वागत है। बोलकर बताइए, मैं आपकी क्या सहायता करूँ?";
      tapText = "माइक दबाएं";
    } else if (langName === "Telugu") {
      welcome = "కార్యవాణికి స్వాగతం. మీరు మాట్లాడి మీ సమస్యను చెప్పండి.";
      tapText = "మాట్లాడటానికి నొక్కండి";
    } else if (langName === "Tamil") {
      welcome = "காரியவாணிக்கு நல்வரவு. உங்களுக்கு என்ன உதவி வேண்டும் என்று பேசுங்கள்.";
      tapText = "பேச தட்டவும்";
    } else if (langName === "Kannada") {
      welcome = "ಕಾರ್ಯವಾಣಿಗೆ ಸುಸ್ವಾಗತ. ನಿಮಗೆ ಬೇಕಾದ ಸಹಾಯವನ್ನು ಮಾತನಾಡಿ ತಿಳಿಸಿ.";
      tapText = "ಮಾತನಾಡಲು ಒತ್ತಿರಿ";
    } else if (langName === "Malayalam") {
      welcome = "കാര്യവാണിയിലേക്ക് സ്വാഗതം. നിങ്ങൾക്ക് എന്ത് സഹായമാണ് വേണ്ടതെന്ന് പറയുക.";
      tapText = "സംസാരിക്കാൻ ടാപ്പ് ചെയ്യുക";
    } else if (langName === "Bengali") {
      welcome = "কার্যবাণীতে স্বাগতম। আপনি কী সাহায্য চান তা মুখে বলুন।";
      tapText = "বলতে ট্যাপ করুন";
    } else if (langName === "Marathi") {
      welcome = "कार्यवाणीमध्ये आपले स्वागत आहे. आपल्याला कशाची मदत हवी आहे ते सांगा.";
      tapText = "बोलण्यासाठी टॅप करा";
    } else if (langName === "Gujarati") {
      welcome = "કાર્યવાણીમાં આપનું સ્વાગત છે. તમને કઈ મદદની જરૂર છે તે બોલીને કહો.";
      tapText = "બોલવા માટે ટેપ કરો";
    } else if (langName === "Punjabi") {
      welcome = "ਕਾਰਜਵਾਣੀ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ਬੋਲ ਕੇ ਦੱਸੋ ਤੁਹਾਨੂੰ ਕੀ ਸਹਾਇਤਾ ਚਾਹੀਦੀ ਹੈ।";
      tapText = "ਬੋਲਣ ਲਈ ਟੈਪ ਕਰੋ";
    } else if (langName === "Odia") {
      welcome = "କାର୍ଯ୍ୟବାଣୀକୁ ସ୍ୱାଗତ। ଆପଣଙ୍କୁ କି ସାହାଯ୍ୟ ଦରକାର କୁହନ୍ତୁ।";
      tapText = "କହିବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ";
    } else if (langName === "Urdu") {
      welcome = "کاریہ وانی میں خوش آمدید۔ آپ کو کس مدد کی ضرورت ہے، بول کر بتائیں۔";
      tapText = "بولنے کے لیے ٹیپ کریں";
    }

    setTranscript(tapText);
    setAiResponse(welcome);
    voiceAgent.speak(welcome, langName);
  };

  const handleMicTap = async () => {
    voiceAgent.cancelSpeech();

    if (voiceState === "LISTENING") {
      setVoiceState("PROCESSING");
      const finalRecordedText = await voiceAgent.stopListening();
      const textToProcess = (finalRecordedText || interimText || transcript).trim();
      
      const isPlaceholder =
        !textToProcess ||
        textToProcess === "Tap to Speak" ||
        textToProcess === "माइक दबाएं" ||
        textToProcess.includes("Listening to you...") ||
        textToProcess.includes("सुन रहा हूँ...");

      if (isPlaceholder) {
        setVoiceState("IDLE");
        return;
      }

      await processUserSpeech(textToProcess);
    } else {
      setVoiceState("LISTENING");
      setInterimText("");
      const listeningMsg = isHindi ? "सुन रहा हूँ..." : "Listening to you...";
      setTranscript(listeningMsg);

      let autoSubmitTimer: any = null;
      await voiceAgent.startListening({
        language: activeLanguage,
        onTranscriptUpdate: (text, isFinal) => {
          if (text) {
            setTranscript(text);
            setInterimText(text);

            if (autoSubmitTimer) clearTimeout(autoSubmitTimer);

            if (isFinal && text.trim().length > 1) {
              voiceAgent.stopListening();
              processUserSpeech(text.trim());
            } else if (text.trim().length > 1) {
              autoSubmitTimer = setTimeout(() => {
                voiceAgent.stopListening();
                processUserSpeech(text.trim());
              }, 1600);
            }
          }
        },
        onError: (err) => {
          if (autoSubmitTimer) clearTimeout(autoSubmitTimer);
          console.warn("Voice input error:", err);
          setVoiceState("ERROR");
          setTranscript(err);
        },
        onListeningStarted: () => {
          setVoiceState("LISTENING");
        }
      });
    }
  };

  const processUserSpeech = async (spokenText: string) => {
    setVoiceState("PROCESSING");
    try {
      const result = await voiceAgent.sendConversationMessage({
        message: spokenText,
        conversationId,
        language: activeLanguage,
        userProfile: currentUser
      });

      if (result.conversationId) {
        setConversationId(result.conversationId);
      }

      setAiResponse(result.replyText);
      setAiEngineSource(result.source || "gemini");
      setAiEngineProvider(result.provider || "Google Gemini 1.5 Flash");

      if (result.previewReady && result.preview) {
        setActiveDraftPreview(result.preview);
        setVoiceState("AWAITING_CONFIRMATION");
      } else {
        setActiveDraftPreview(null);
        setVoiceState("SPEAKING");
      }

      const speakRes = voiceAgent.speak(
        result.replyText,
        activeLanguage,
        () => setVoiceState(result.previewReady ? "AWAITING_CONFIRMATION" : "SPEAKING"),
        () => setVoiceState(result.previewReady ? "AWAITING_CONFIRMATION" : "IDLE")
      );
      if (!speakRes.spoken && speakRes.notice) {
        setVoiceNotice(speakRes.notice);
      } else {
        setVoiceNotice(null);
      }
    } catch (err) {
      console.error("Conversation processing error:", err);
      const errMsg = isHindi
        ? "माफ़ कीजिए, संपर्क में समस्या आई। कृपया पुनः प्रयास करें।"
        : "Sorry, I could not process your request. Please try speaking again.";
      setAiResponse(errMsg);
      setVoiceState("ERROR");
      voiceAgent.speak(errMsg, activeLanguage);
    }
  };

  const handleConfirmRequest = async () => {
    if (!activeDraftPreview) return;
    try {
      const category = activeDraftPreview.fields?.find(f => f.key === 'category')?.value?.toLowerCase().includes('health') ? 'health' : 'civic';
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: conversationId,
          category_id: category,
          service_type: activeDraftPreview.serviceType || "Civic Request",
          title: activeDraftPreview.title,
          description: activeDraftPreview.description,
          location: activeDraftPreview.location,
          priority: activeDraftPreview.priority || "medium",
          fields: activeDraftPreview.fields || []
        })
      });
      const data = await res.json();
      if (data.success && data.request) {
        await fetch(`/api/requests/${data.request.id}/confirm`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation_method: "voice_confirmed" })
        });

        const trackingNumber = data.request.tracking_number;
        const confirmMsg = isHindi
          ? `आपका आवेदन आधिकारिक रूप से दर्ज हो गया है! ट्रैकिंग संख्या: ${trackingNumber}।`
          : `Your request has been officially submitted! Tracking reference: ${trackingNumber}.`;

        setAiResponse(confirmMsg);
        setActiveDraftPreview(null);
        setVoiceState("SPEAKING");
        voiceAgent.speak(confirmMsg, activeLanguage);
      }
    } catch (err) {
      console.error("Failed to submit request:", err);
      const errSub = isHindi ? "आवेदन दर्ज करने में समस्या आई।" : "Failed to submit request.";
      setAiResponse(errSub);
    }
  };

  const handleCancelRequest = () => {
    setActiveDraftPreview(null);
    const cancelMsg = isHindi
      ? "आवेदन रद्द कर दिया गया है। आप कोई अन्य सहायता बोलकर बता सकते हैं।"
      : "Draft cancelled. You can speak any changes or ask for other assistance.";
    setAiResponse(cancelMsg);
    setVoiceState("IDLE");
    voiceAgent.speak(cancelMsg, activeLanguage);
  };

  const handleGoogleLogin = (email = "rahul.verma@gmail.com", name = "Rahul Verma") => {
    setCurrentUser({
      id: "usr_google_" + Date.now(),
      name,
      email,
      city: "India"
    });
    setShowAuthModal(false);
    setActiveTab("voice");
    speakText(isHindi ? `गूगल से स्वागत है, ${name}!` : `Welcome, ${name}! Connected with Google.`);
  };

  const handleEmailAuth = () => {
    if (authTab === "signin") {
      const name = authIdentifier.includes("priya") ? "Priya Sharma" : authIdentifier.includes("ramesh") ? "Ramesh Patel" : authIdentifier.split("@")[0];
      setCurrentUser({
        id: "usr_" + Date.now(),
        name,
        email: authIdentifier,
        city: "India"
      });
      setShowAuthModal(false);
      setActiveTab("voice");
      speakText(isHindi ? `नमस्ते ${name}, आप प्रवेश कर चुके हैं।` : `Welcome back, ${name}!`);
    } else {
      const name = authName.trim() || "Citizen";
      setCurrentUser({
        id: "usr_" + Date.now(),
        name,
        email: authIdentifier || "user@karyavaani.in",
        city: "India"
      });
      setShowAuthModal(false);
      setActiveTab("voice");
      speakText(isHindi ? `खाता बन गया है। नमस्ते ${name}!` : `Account created! Welcome, ${name}.`);
    }
  };

  return (
    <main className="flex justify-center items-center min-h-screen p-0 sm:p-4 bg-slate-900/10">
      <div className="w-full max-w-md h-[100dvh] sm:h-[844px] bg-[#FAF5FF] flex flex-col justify-between relative shadow-2xl overflow-hidden sm:rounded-[40px] border border-purple-200/60">
        
        {/* Top Header */}
        <header className="px-5 pt-8 pb-3 flex justify-between items-center bg-white/70 backdrop-blur-md border-b border-purple-100/60 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 flex items-center justify-center shadow-2xs hover:bg-purple-100 transition active:scale-95"
              title="Open Navigation Menu"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-purple-800" />
            </button>
            <div>
              <h1 className="text-lg font-black text-purple-950 tracking-tight">
                {isHindi ? "कार्यवाणी" : "KaryaVaani"}
              </h1>
              <p className="text-[10px] font-semibold text-purple-700">
                {isHindi ? `नमस्ते, ${currentUser.name}! 👋` : `Hello, ${currentUser.name}! 👋`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 12-Language Selector Button */}
            <button
              onClick={() => setShowLanguageModal(true)}
              className="px-2.5 py-1 rounded-full bg-white border border-purple-200 text-purple-800 text-[11px] font-bold shadow-xs hover:bg-purple-50 transition flex items-center gap-1"
              title="Change Language"
            >
              <span>🌐</span>
              <span>{currentLangConfig.nativeName}</span>
            </button>

            <button
              onClick={() => speakCurrentResponse()}
              className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-800 text-[11px] font-bold transition shadow-xs"
              title={isHindi ? "आवाज में सुनें" : "Listen aloud"}
            >
              <Volume2 className="w-3.5 h-3.5 text-purple-700" />
            </button>

            {/* Profile Button */}
            <button
              onClick={() => setActiveTab("profile")}
              className="w-9 h-9 rounded-full bg-purple-100 border border-purple-300 text-purple-900 flex items-center justify-center shadow-2xs hover:scale-105 transition"
              title="Account Details"
            >
              <User className="w-4 h-4 text-purple-800" />
            </button>
          </div>
        </header>

        {/* Screen Content: Primary Landing is Voice Chat Page */}
        <div className="flex-1 overflow-y-auto px-5 py-4 pb-24">
          <AnimatePresence mode="wait">
            {activeTab === "voice" && (
              <motion.div
                key="voice"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center justify-center space-y-5 text-center my-auto min-h-[500px]"
              >
                {/* User Greeting Bar */}
                <div className="px-3 py-1 rounded-full bg-white border border-purple-100 text-[11px] font-bold text-slate-700 shadow-2xs">
                  {isHindi ? `नमस्ते, ${currentUser.name}! 👋` : `Hello, ${currentUser.name}! 👋`}
                </div>

                {/* Animated Luminous Studio Mic Hero Centerpiece */}
                <div className="relative py-4 flex items-center justify-center">
                  <motion.div
                    animate={{
                      scale: isListening ? [1, 1.25, 1] : voiceState === "SPEAKING" ? [1, 1.15, 1] : [1, 1.06, 1],
                      opacity: isListening ? [0.6, 0.2, 0.6] : [0.3, 0.1, 0.3]
                    }}
                    transition={{ repeat: Infinity, duration: isListening ? 1.2 : 2.5 }}
                    className="absolute w-36 h-36 rounded-full bg-purple-500/20 pointer-events-none"
                  />

                  <button
                    onClick={handleMicTap}
                    className={`w-28 h-28 rounded-full flex items-center justify-center text-white shadow-2xl transition duration-300 relative group ${
                      isListening
                        ? "bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 shadow-rose-600/40"
                        : voiceState === "PROCESSING"
                        ? "bg-gradient-to-tr from-amber-600 to-purple-600 shadow-amber-600/40 animate-pulse"
                        : "bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 shadow-purple-600/40 hover:scale-105 active:scale-95"
                    }`}
                  >
                    <svg className="w-12 h-12 text-white drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="2" width="6" height="11" rx="3" fill="currentColor" fillOpacity="0.95" stroke="none" />
                      <path d="M5 10v1a7 7 0 0 0 14 0v-1" strokeWidth="2.4" />
                      <line x1="12" y1="18" x2="12" y2="22" strokeWidth="2.4" />
                      <line x1="8" y1="22" x2="16" y2="22" strokeWidth="2.4" />
                      <path d="M2 9a11 11 0 0 0 0 4" strokeWidth="1.8" opacity="0.8" />
                      <path d="M22 9a11 11 0 0 1 0 4" strokeWidth="1.8" opacity="0.8" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-1">
                  <h2 className="text-sm font-extrabold text-purple-950">
                    {voiceState === "LISTENING"
                      ? (isHindi ? "सुन रहा हूँ..." : "Listening...")
                      : voiceState === "PROCESSING"
                      ? (isHindi ? "समझ रहा हूँ..." : "Understanding context...")
                      : voiceState === "SPEAKING"
                      ? (isHindi ? "बोल रहा हूँ..." : "Responding...")
                      : voiceState === "AWAITING_CONFIRMATION"
                      ? (isHindi ? "सहमति की प्रतीक्षा..." : "Awaiting your confirmation...")
                      : (isHindi ? "माइक दबाएं" : "Tap to Speak")}
                  </h2>
                </div>

                {/* Spoken Transcript Card */}
                <div className="w-full bg-white p-3.5 rounded-2xl border border-purple-200/80 shadow-xs text-left space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <span className={`w-2 h-2 rounded-full ${isListening ? "bg-rose-500 animate-pulse" : "bg-emerald-500"}`} />
                    <span>{isListening ? (isHindi ? "सुन रहा हूँ" : "Listening") : (isHindi ? "आपके बोले शब्द" : "Your Spoken Words")}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 italic">{transcript}</p>
                </div>

                {/* AI Answer Card with Engine Source Distinction */}
                {aiResponse && (
                  <div className="w-full bg-purple-50/80 p-3.5 rounded-2xl border-l-4 border-l-purple-600 border border-purple-100 text-left space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-extrabold text-purple-800 uppercase flex items-center gap-1">
                        <span>{aiEngineSource === "offline_fallback" ? "⚡" : "✨"}</span>
                        <span>{isHindi ? "कार्यवाणी उत्तर" : "KaryaVaani Spoken Answer"}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-200/70 text-purple-900 border border-purple-300">
                          {aiEngineSource === "offline_fallback" ? "⚡ Offline Engine" : "✨ Gemini AI"}
                        </span>
                        {voiceState === "SPEAKING" ? (
                          <button
                            onClick={() => {
                              voiceAgent.cancelSpeech();
                              setVoiceState("IDLE");
                            }}
                            className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 hover:bg-rose-100 transition animate-pulse"
                            title="Stop speaking"
                          >
                            ⏹ {isHindi ? "रोकें" : "Stop"}
                          </button>
                        ) : (
                          <button
                            onClick={speakCurrentResponse}
                            className="text-[10px] font-bold text-purple-700 bg-white px-2 py-0.5 rounded-full border border-purple-200 hover:bg-purple-100 transition"
                          >
                            🔊 {isHindi ? "दोबारा सुनें" : "Listen"}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-normal whitespace-pre-line">{aiResponse}</p>
                  </div>
                )}

                {/* Voice Availability Notice (when device TTS voice is not installed) */}
                {voiceNotice && (
                  <div className="w-full bg-amber-50 p-2.5 rounded-2xl border border-amber-200 text-amber-900 text-[10px] flex items-center gap-2 font-medium text-left">
                    <span className="text-amber-600 font-bold shrink-0">ℹ️</span>
                    <span>{voiceNotice}</span>
                  </div>
                )}

                {/* Structured Action Preview & Explicit Consent Card */}
                {activeDraftPreview && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="w-full bg-white p-4 rounded-3xl border-2 border-purple-400 shadow-md text-left space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-purple-100">
                      <div>
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                          {activeDraftPreview.serviceType || "Action Preview"}
                        </span>
                        <h3 className="text-xs font-extrabold text-slate-800 mt-1">
                          {activeDraftPreview.title}
                        </h3>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        {isHindi ? "पुष्टि आवश्यक" : "Confirmation Required"}
                      </span>
                    </div>

                    {/* Preview Fields */}
                    <div className="space-y-1.5 text-[11px] bg-purple-50/40 p-2.5 rounded-2xl border border-purple-100">
                      {activeDraftPreview.fields && activeDraftPreview.fields.length > 0 ? (
                        activeDraftPreview.fields.map((f, idx) => (
                          <div key={idx} className="flex justify-between items-start py-0.5 border-b border-purple-100/50 last:border-0">
                            <span className="text-slate-500 font-medium">{f.label}:</span>
                            <span className="font-bold text-slate-800 text-right ml-2">{f.value}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600">{activeDraftPreview.description}</p>
                      )}
                    </div>

                    {/* Explicit Confirmation Buttons */}
                    <div className="pt-1 space-y-2">
                      <p className="text-[10px] text-slate-500 text-center italic">
                        {isHindi
                          ? "कृपया विवरण की समीक्षा करें। आपकी स्पष्ट सहमति के बिना कोई आवेदन नहीं भेजा जाएगा।"
                          : "Please review the details. No request is submitted without your explicit approval."}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancelRequest}
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition text-center"
                        >
                          {isHindi ? "रद्द करें" : "Cancel"}
                        </button>
                        <button
                          onClick={handleConfirmRequest}
                          className="flex-1 py-2 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1.5 active:scale-98"
                        >
                          <Check className="w-3.5 h-3.5 text-white" />
                          <span>{isHindi ? "पुष्टि करें व भेजें" : "Confirm & Submit"}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Profile & Account Details View */}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-4 pt-2"
              >
                {/* Profile Avatar Card */}
                <div className="bg-white p-4 rounded-3xl border border-purple-200/80 shadow-sm flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-md">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-base font-extrabold text-slate-800">{currentUser.name}</h2>
                    <p className="text-xs text-slate-500 font-medium">{currentUser.email}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
                        {isHindi ? "सत्यापित खाता" : "Verified Account"}
                      </span>
                      <span className="text-[9px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                        {isHindi ? "नागरिक" : "Citizen"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Account Details Card */}
                <div className="bg-white p-4 rounded-3xl border border-purple-200/80 shadow-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-purple-100">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                      <span>📋</span>
                      <span>{isHindi ? "खाता विवरण" : "Account Details"}</span>
                    </div>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                      {isHindi ? "सक्रिय" : "Active"}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500 font-medium">{isHindi ? "पूरा नाम" : "Full Name"}</span>
                      <span className="font-bold text-slate-800">{currentUser.name}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{isHindi ? "ईमेल / फोन" : "Email / Mobile"}</span>
                      <span className="font-bold text-slate-800">{currentUser.email}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{isHindi ? "शहर / जिला" : "City / District"}</span>
                      <span className="font-bold text-slate-800">{currentUser.city}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{isHindi ? "सुरक्षा" : "Security"}</span>
                      <span className="font-bold text-teal-700 flex items-center gap-1">
                        <span>🔒</span> {isHindi ? "पासवर्ड व गूगल सुरक्षित" : "Password / Google Secured"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Switch User / Logout Controls */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="w-full py-2.5 px-3 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md transition"
                  >
                    {isHindi ? "उपयोगकर्ता बदलें / नया खाता" : "Switch User / Add Account"}
                  </button>
                  <button
                    onClick={() => {
                      setCurrentUser({ id: "usr_guest_" + Date.now(), name: "Citizen", email: "guest@karyavaani.in", city: "India" });
                      setActiveTab("voice");
                    }}
                    className="w-full py-2.5 px-3 rounded-2xl bg-white border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50 transition"
                  >
                    {isHindi ? "लॉग आउट" : "Sign Out"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Assistant Voice Settings View (Navigated from Side Menu) */}
            {activeTab === "voiceSettings" && (
              <motion.div
                key="voiceSettings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-4 pt-1 pb-16"
              >
                {/* Top Bar with Back Button */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setActiveTab("home")}
                    className="w-8 h-8 rounded-full bg-white border border-purple-200 shadow-xs flex items-center justify-center text-xs font-bold text-purple-900 hover:scale-105 transition"
                    title="Go Back"
                  >
                    ←
                  </button>
                  <h2 className="text-sm font-black text-slate-900">
                    {isHindi ? "सहायक आवाज सेटिंग्स" : "Assistant Voice"}
                  </h2>
                  <div className="w-8"></div>
                </div>

                {/* Description Card */}
                <div className="bg-white p-3.5 rounded-3xl border border-purple-100 shadow-sm space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎙️</span>
                    <h3 className="text-xs font-extrabold text-purple-950">
                      {isHindi ? "आवाज व चरित्र चयन" : "Voice Character & Tone"}
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                    {isHindi
                      ? "कक्षा, सेवा व सामान्य प्रश्नों के उत्तरों के लिए अपनी पसंदीदा आवाज चुनें।"
                      : "Choose your preferred spoken assistant voice. KaryaVaani uses this voice for all answers, scheme guides, and spoken alerts."}
                  </p>
                </div>

                {/* THE ASSISTANT VOICE CARD (Exact match to User Screenshot Image 2) */}
                <div className="p-4 rounded-3xl bg-gradient-to-b from-[#1E1B4B] via-[#2A175B] to-[#1E1B4B] text-white border border-purple-400/30 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🎙️</span>
                      <span className="text-sm font-extrabold tracking-wide">
                        {isHindi ? "सहायक आवाज" : "Assistant Voice"}
                      </span>
                    </div>
                    <span className="text-[11px] px-3 py-1 rounded-full font-bold bg-pink-500/30 text-pink-200 border border-pink-400/40 shadow-xs">
                      {voiceGender === "female" ? (isHindi ? "महिला 👩" : "Woman 👩") : (isHindi ? "पुरुष 👨" : "Man 👨")}
                    </span>
                  </div>

                  {/* Woman & Man Toggle Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceGender("female");
                        try { localStorage.setItem("kv_voice_gender", "female"); } catch (e) {}
                        if (typeof window !== "undefined" && (window as any).speakText) {
                          (window as any).speakText(isHindi ? "महिला आवाज चुनी गई।" : "Female voice selected.");
                        }
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 ${
                        voiceGender === "female"
                          ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white ring-2 ring-pink-400/60 font-extrabold shadow-md"
                          : "bg-white/10 text-white/80 hover:bg-white/20 border border-white/10"
                      }`}
                    >
                      <span className="text-base">👩</span>
                      <span>{isHindi ? "महिला" : "Woman"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceGender("male");
                        try { localStorage.setItem("kv_voice_gender", "male"); } catch (e) {}
                        if (typeof window !== "undefined" && (window as any).speakText) {
                          (window as any).speakText(isHindi ? "पुरुष आवाज चुनी गई।" : "Male voice selected.");
                        }
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 ${
                        voiceGender === "male"
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white ring-2 ring-blue-400/60 font-extrabold shadow-md"
                          : "bg-white/10 text-white/80 hover:bg-white/20 border border-white/10"
                      }`}
                    >
                      <span className="text-base">👨</span>
                      <span>{isHindi ? "पुरुष" : "Man"}</span>
                    </button>
                  </div>
                </div>

                {/* Voice Audio Preview Buttons */}
                <div className="bg-white p-3.5 rounded-3xl border border-purple-100 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                    <span>🔊 {isHindi ? "आवाज का परीक्षण करें" : "Test Voice Preview"}</span>
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                      {isHindi ? "लाइव ऑडियो" : "Live Audio"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        if (typeof window !== "undefined" && (window as any).playVoiceSample) {
                          (window as any).playVoiceSample("female");
                        } else if (typeof window !== "undefined" && (window as any).speakText) {
                          (window as any).speakText(isHindi ? "नमस्ते! मैं आपकी कार्यवाणी सहायिका हूँ।" : "Hello! I am your KaryaVaani woman assistant.", activeLanguage);
                        }
                      }}
                      className="py-2.5 px-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-800 text-xs font-bold border border-pink-200 flex items-center justify-center gap-1.5 transition active:scale-95"
                    >
                      <span>▶️</span>
                      <span>{isHindi ? "महिला सुनें" : "Hear Woman"}</span>
                    </button>
                    <button
                      onClick={() => {
                        if (typeof window !== "undefined" && (window as any).playVoiceSample) {
                          (window as any).playVoiceSample("male");
                        } else if (typeof window !== "undefined" && (window as any).speakText) {
                          (window as any).speakText(isHindi ? "नमस्ते! मैं आपका कार्यवाणी सहायक हूँ।" : "Hello! I am your KaryaVaani man assistant.", activeLanguage);
                        }
                      }}
                      className="py-2.5 px-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200 flex items-center justify-center gap-1.5 transition active:scale-95"
                    >
                      <span>▶️</span>
                      <span>{isHindi ? "पुरुष सुनें" : "Hear Man"}</span>
                    </button>
                  </div>
                </div>

                {/* Confirm & Return Button */}
                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab("home")}
                    className="w-full py-3 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs shadow-md transition active:scale-98 flex items-center justify-center gap-2"
                  >
                    <span>✓</span>
                    <span>{isHindi ? "पुष्टि करें और मुख्य पृष्ठ पर जाएं" : "Confirm & Return to Home"}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Bottom Navigation Dock */}
        <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-purple-100/80 flex items-center justify-around px-2 z-30 shadow-lg">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-bold transition ${activeTab === "home" ? "text-purple-700" : "text-slate-500"}`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span>{isHindi ? "मुख्य पृष्ठ" : "Home"}</span>
          </button>

          <button
            onClick={() => setActiveTab("knowledge")}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-bold transition ${activeTab === "knowledge" ? "text-purple-700" : "text-slate-500"}`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            <span>{isHindi ? "ज्ञान भंडार" : "Know All"}</span>
          </button>

          {/* Elevated Center Mic Button */}
          <button
            onClick={() => {
              if (activeTab !== "voice") {
                setActiveTab("voice");
              } else {
                handleMicTap();
              }
            }}
            className="relative -top-4 w-13 h-13 rounded-full bg-purple-700 text-white flex items-center justify-center shadow-xl shadow-purple-600/40 border-4 border-white hover:scale-105 active:scale-95 transition"
          >
            <Mic className="w-6 h-6" />
          </button>

          <button
            onClick={() => setActiveTab("requests")}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-bold transition ${activeTab === "requests" ? "text-purple-700" : "text-slate-500"}`}
          >
            <ClipboardList className="w-5 h-5 mb-0.5" />
            <span>{isHindi ? "आवेदन" : "Requests"}</span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-bold transition ${activeTab === "profile" ? "text-purple-700" : "text-slate-500"}`}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span>{isHindi ? "खाता विवरण" : "Account"}</span>
          </button>
        </nav>

        {/* 12 Indian Languages Selection Modal */}
        <AnimatePresence>
          {showLanguageModal && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLanguageModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 10 }}
                className="relative bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-purple-200 space-y-4 z-10"
              >
                <div className="flex justify-between items-center pb-2 border-b border-purple-100">
                  <div>
                    <h3 className="text-sm font-black text-purple-950 flex items-center gap-1.5">
                      <span>🌐</span>
                      <span>{isHindi ? "भाषा चुनें" : "Select Preferred Language"}</span>
                    </h3>
                    <p className="text-[10px] text-purple-700 font-medium">
                      12 Indian Languages Supported
                    </p>
                  </div>
                  <button
                    onClick={() => setShowLanguageModal(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 hover:bg-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = activeLanguage === lang.name;
                    return (
                      <button
                        key={lang.id}
                        onClick={() => handleSelectLanguage(lang.name)}
                        className={`p-2.5 rounded-2xl border text-left transition flex items-center justify-between ${
                          isSelected
                            ? "bg-purple-700 text-white border-purple-700 shadow-sm"
                            : "bg-purple-50/50 hover:bg-purple-100/70 border-purple-200/80 text-purple-950"
                        }`}
                      >
                        <div>
                          <div className={`text-xs font-bold ${isSelected ? "text-white" : "text-purple-950"}`}>
                            {lang.nativeName}
                          </div>
                          <div className={`text-[10px] ${isSelected ? "text-purple-200" : "text-slate-500"}`}>
                            {lang.name}
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Side Navigation Drawer */}
        <AnimatePresence>
          {isDrawerOpen && (
            <div className="absolute inset-0 z-50 flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsDrawerOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="relative w-[82%] max-w-[310px] h-full bg-gradient-to-b from-[#1E1B4B] via-[#2E1065] to-[#1E1B4B] text-white flex flex-col justify-between shadow-2xl z-10 p-5"
              >
                {/* Drawer Top */}
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white/10 border border-purple-400 flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-200" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-white">{currentUser.name}</h3>
                      <p className="text-[10px] text-purple-200/80">{currentUser.city}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Drawer Items */}
                <div className="flex-1 py-4 space-y-1.5 overflow-y-auto no-scrollbar">
                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("home"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>🗂️</span>
                    <span>{isHindi ? "मुख्य सेवाएं" : "Categories"}</span>
                  </button>

                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("requests"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>📋</span>
                    <span>{isHindi ? "मेरे आवेदन" : "My Requests"}</span>
                  </button>

                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("voice"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>🎙️</span>
                    <span>{isHindi ? "आवाज सहायक" : "Voice Assistant"}</span>
                  </button>

                  {/* Assistant Voice Settings Submenu Item */}
                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("voiceSettings"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>🎙️</span>
                    <span className="flex-1">{isHindi ? "सहायक आवाज" : "Assistant Voice"}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/30 text-pink-200 border border-pink-400/30 font-bold">
                      {voiceGender === "female" ? (isHindi ? "महिला 👩" : "Woman 👩") : (isHindi ? "पुरुष 👨" : "Man 👨")}
                    </span>
                  </button>

                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("knowledge"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>🧠</span>
                    <span>{isHindi ? "ज्ञान भंडार" : "Knowledge Hub"}</span>
                  </button>

                  <button
                    onClick={() => { setIsDrawerOpen(false); setActiveTab("profile"); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-white/90 hover:bg-white/10 text-xs font-bold transition text-left"
                  >
                    <span>👤</span>
                    <span>{isHindi ? "खाता विवरण" : "Account Details"}</span>
                  </button>

                  <button
                    onClick={() => { setIsDrawerOpen(false); setIsAboutModalOpen(true); }}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-amber-300 bg-amber-400/10 border border-amber-400/20 hover:bg-amber-400/20 text-xs font-bold transition text-left"
                  >
                    <span>ℹ️</span>
                    <span>About</span>
                  </button>
                </div>

                {/* Drawer Footer */}
                <div className="pt-3 border-t border-white/10">
                  <button
                    onClick={() => { setIsDrawerOpen(false); setShowAuthModal(true); }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition text-center"
                  >
                    🚪 {isHindi ? "प्रवेश / खाता बदलें" : "Sign In / Switch User"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* About KaryaVaani Modal */}
        <AnimatePresence>
          {isAboutModalOpen && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAboutModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 10 }}
                className="relative bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-purple-200 space-y-3.5 z-10"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 text-base">🌟</span>
                    <h3 className="text-sm font-black text-purple-950">About KaryaVaani</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => speakText("About KaryaVaani. A multilingual, voice-first AI platform designed to make essential digital services accessible to everyone in India, regardless of their language, literacy level or technical knowledge. Nobody should be excluded from essential digital services because they cannot read, type or navigate complicated applications. Just speak, and get things done.")}
                      className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-800 text-[10px] font-bold transition shadow-xs"
                      title="Listen Vision"
                    >
                      <Volume2 className="w-3 h-3 text-purple-700" />
                      <span>Listen Vision</span>
                    </button>
                    <button
                      onClick={() => setIsAboutModalOpen(false)}
                      className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 hover:bg-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-normal">
                  A multilingual, voice-first AI platform designed to make essential digital services accessible to everyone in India, regardless of their language, literacy level or technical knowledge.
                </p>

                <div className="bg-purple-50/90 p-3 rounded-2xl border border-purple-200/80">
                  <p className="text-[11px] italic font-medium text-purple-900 leading-relaxed">
                    "Nobody should be excluded from essential digital services because they cannot read, type or navigate complicated applications. Just speak, and get things done."
                  </p>
                </div>

                <div className="pt-2 border-t border-purple-100 text-center">
                  <p className="text-[10px] font-bold text-purple-800">
                    KaryaVaani — Your Voice. Your Actions. • Made for All of India 🇮🇳
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Multi-User & Google Authentication Modal */}
        <AnimatePresence>
          {showAuthModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 10 }}
                className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-purple-200 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-purple-950">
                      {isHindi ? "खाता व प्रवेश" : "Account & Login"}
                    </h3>
                    <p className="text-[10px] text-purple-700 font-bold">
                      {isHindi ? "गूगल या मोबाइल से प्रवेश करें" : "Sign in to access your requests"}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAuthModal(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 hover:bg-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Tabs: Sign In / Create Account */}
                <div className="bg-purple-100/70 p-1 rounded-xl flex">
                  <button
                    onClick={() => setAuthTab("signin")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${authTab === "signin" ? "bg-white text-purple-900 shadow-xs" : "text-slate-600"}`}
                  >
                    {isHindi ? "प्रवेश करें" : "Sign In"}
                  </button>
                  <button
                    onClick={() => setAuthTab("signup")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${authTab === "signup" ? "bg-white text-purple-900 shadow-xs" : "text-slate-600"}`}
                  >
                    {isHindi ? "नया खाता बनाएं" : "Create Account"}
                  </button>
                </div>

                {/* Continue with Google Button */}
                <button
                  onClick={() => handleGoogleLogin()}
                  className="w-full py-2.5 px-3 rounded-2xl bg-white border border-slate-200 hover:border-purple-300 shadow-xs flex items-center justify-center gap-2.5 font-bold text-xs text-slate-800 transition active:scale-98"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                  <span>{isHindi ? "गूगल से आगे बढ़ें" : "Continue with Google"}</span>
                </button>

                <div className="flex items-center">
                  <div className="flex-1 border-t border-purple-100" />
                  <span className="px-2 text-[10px] text-slate-400 font-semibold">
                    {isHindi ? "अथवा विवरण दर्ज करें" : "or with credentials"}
                  </span>
                  <div className="flex-1 border-t border-purple-100" />
                </div>

                {authTab === "signup" && (
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">{isHindi ? "पूरा नाम" : "Full Name"}</label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder={isHindi ? "अपना नाम लिखें" : "Enter your name"}
                      className="w-full bg-purple-50/40 border border-purple-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-600"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">{isHindi ? "मोबाइल नंबर या ईमेल" : "Mobile Number or Email"}</label>
                  <input
                    type="text"
                    value={authIdentifier}
                    onChange={(e) => setAuthIdentifier(e.target.value)}
                    placeholder={isHindi ? "मोबाइल या ईमेल दर्ज करें" : "Mobile or email"}
                    className="w-full bg-purple-50/40 border border-purple-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">{isHindi ? "पासवर्ड" : "Password"}</label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-purple-50/40 border border-purple-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <button
                  onClick={handleEmailAuth}
                  className="w-full py-2.5 rounded-xl bg-purple-700 text-white font-bold text-xs shadow-md hover:bg-purple-800 transition"
                >
                  {authTab === "signin"
                    ? (isHindi ? "कार्यवाणी में प्रवेश करें" : "Sign In to KaryaVaani")
                    : (isHindi ? "निशुल्क खाता बनाएं" : "Create Free Account")}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
