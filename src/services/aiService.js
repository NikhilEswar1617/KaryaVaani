// src/services/aiService.js
// Multilingual Indic AI Engine with Provider-Independent Adapter Architecture

const { CATEGORIES } = require('../config/constants');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'mock';
    this.geminiKey = process.env.GEMINI_API_KEY || null;
    this.geminiModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  }

  async processConversation({ message, conversationHistory = [], categoryId, language = 'Hindi', userProfile = {} }) {
    // 1. If valid Gemini API key is configured, call Gemini API
    if (this.geminiKey && this.provider === 'gemini') {
      try {
        return await this.callGeminiAPI({ message, conversationHistory, categoryId, language, userProfile });
      } catch (err) {
        console.warn('⚠️ Gemini API call failed or timed out, using fallback Indic AI engine:', err.message);
      }
    }

    // 2. Intelligent, context-aware Indic AI reasoning engine (rule-based + NLP entity extraction)
    return this.fallbackIndicEngine({ message, conversationHistory, categoryId, language, userProfile });
  }

  async callGeminiAPI({ message, conversationHistory = [], categoryId, language, userProfile = {} }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.geminiModel}:generateContent?key=${this.geminiKey}`;

    const systemPrompt = `You are KaryaVaani (कार्यवाणी), an intelligent, conversational, and compassionate voice-first AI assistant for India.
You behave similarly to a friendly, knowledgeable conversational assistant (like ChatGPT Voice) with native fluency in Indian languages.

User Language: ${language}
Current Context/Domain: ${categoryId || 'general'}
User Name: ${userProfile?.name || 'Citizen'}
City: ${userProfile?.city || 'India'}

TWO CORE CAPABILITIES:
---------------------------------------------
CAPABILITY A: GENERAL AI CONVERSATION (DEFAULT)
- Covers open-ended conversational questions: education, science, mathematics, technology, programming, general knowledge, history, culture, language translation, summaries, suggestions, everyday explanations, and multi-turn follow-ups (e.g. "Explain more", "Give an example", "Why is that?").
- Tone: Friendly, articulate, concise, and natural for spoken voice output.
- Behavior: Directly answer the user's question in ${language}. Remember context from previous turns. If you do not know something or it is private/unavailable, honestly state so instead of inventing fake facts.
- IMPORTANT: DO NOT demand a street address, DO NOT invent government forms, and DO NOT force general questions into civic complaints.
- Output JSON format:
{
  "capability": "general_assistant",
  "intent": "general_conversation",
  "replyText": "Direct, conversational, and helpful explanation in ${language}",
  "previewReady": false
}

CAPABILITY B: CIVIC & PUBLIC SERVICE ACTIONS
- Covers explicit citizen action workflows: filing municipal complaints (broken streetlights, potholes, water leaks, garbage), healthcare OPD booking, scholarship assistance, or business ledgers.
- If information is missing (e.g., location/street/landmark for a civic complaint): ask a clear conversational clarification question in ${language}:
  {
    "capability": "action_service",
    "intent": "civic_complaint_initiation",
    "categoryId": "civic",
    "missingFields": ["location"],
    "clarificationQuestion": "Question in ${language}",
    "replyText": "Question in ${language}",
    "previewReady": false
  }
- If sufficient information is provided: prepare the structured request preview for explicit citizen consent:
  {
    "capability": "action_service",
    "intent": "civic_complaint_ready",
    "categoryId": "civic|health|kisan|education|business",
    "missingFields": [],
    "previewReady": true,
    "preview": {
      "title": "Clear short title",
      "serviceType": "Specific service type",
      "description": "Problem summary",
      "location": "Reported location",
      "priority": "low|medium|high|emergency",
      "fields": [{"key": "category", "label": "Service Category", "value": "..."}, {"key": "type", "label": "Request Type", "value": "..."}, {"key": "location", "label": "Reported Location", "value": "..."}],
      "spokenSummary": "Concise spoken summary in ${language} asking user to review and confirm"
    },
    "replyText": "Summary in ${language} requesting explicit user confirmation"
  }

RESPONSE FORMAT:
Always return valid JSON adhering to the schemas above.`;

    // Format conversation history ensuring clean alternating turns (user -> model -> user -> model)
    const formattedHistory = [];
    let lastRole = null;
    for (const m of conversationHistory) {
      if (m.content && m.content.trim()) {
        const role = m.sender === 'user' ? 'user' : 'model';
        if (role !== lastRole) {
          formattedHistory.push({ role, parts: [{ text: m.content.trim() }] });
          lastRole = role;
        } else if (formattedHistory.length > 0) {
          formattedHistory[formattedHistory.length - 1].parts[0].text += '\n' + m.content.trim();
        }
      }
    }

    if (lastRole === 'user' && formattedHistory.length > 0) {
      formattedHistory[formattedHistory.length - 1].parts[0].text += '\n' + message;
    } else {
      formattedHistory.push({ role: 'user', parts: [{ text: message }] });
    }

    const isExplicitService = categoryId && categoryId !== 'general';
    const temperature = isExplicitService ? 0.2 : 0.6;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: formattedHistory,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { temperature, maxOutputTokens: 1024 }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Attempt parsing JSON from markdown code fences or plain text
    const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, rawText];
    try {
      const parsed = JSON.parse(jsonMatch[1]);
      const replyText = parsed.replyText || parsed.clarificationQuestion || (parsed.preview && parsed.preview.spokenSummary) || 'Understood.';
      return {
        ...parsed,
        replyText,
        source: 'gemini',
        provider: this.geminiModel || 'Google Gemini'
      };
    } catch {
      return {
        replyText: rawText.replace(/```(?:json)?/g, '').replace(/```/g, '').trim(),
        intent: 'general_conversation',
        previewReady: false,
        source: 'gemini',
        provider: this.geminiModel || 'Google Gemini'
      };
    }
  }

  fallbackIndicEngine({ message, conversationHistory, categoryId, language, userProfile }) {
    const text = message.toLowerCase().trim();

    // Multilingual language greetings & helpers
    const translations = {
      English: {
        askLocation: "I can help you file this complaint. Which street, landmark, or area is it located in?",
        askDetails: "Could you tell me a little more about the exact problem?",
        readyCivic: "I have prepared your official complaint draft. Please review the details.",
        readyHealth: "I have prepared your OPD appointment request. Please review the details.",
        readyEducation: "I have generated your scholarship checklist and application request.",
        readyBusiness: "I have recorded this entry in your digital ledger. Please review.",
        readyEveryday: "I have prepared your daily assistance request.",
        readySummary: (type, loc) => `Request for ${type} at ${loc} prepared for your review.`
      },
      Hindi: {
        askLocation: "मैं इस शिकायत को दर्ज कराने में आपकी मदद करूँगा। कृपया बताएं यह किस सड़क, चौराहे या इलाके में स्थित है?",
        askDetails: "कृपया समस्या के बारे में थोड़ा और विस्तार से बताएं।",
        readyCivic: "मैंने आपका आधिकारिक शिकायत प्रारूप तैयार कर लिया है। कृपया विवरण की समीक्षा करें।",
        readyHealth: "मैंने आपकी अस्पताल ओपीडी पर्ची का अनुरोध तैयार कर लिया है। कृपया विवरण देखें।",
        readyEducation: "मैंने आपकी छात्रवृत्ति पात्रता व आवश्यक दस्तावेजों की सूची तैयार कर ली है।",
        readyBusiness: "मैंने आपके व्यापार खाते में यह प्रविष्टि दर्ज कर ली है। कृपया विवरण देखें।",
        readyEveryday: "मैंने आपकी सहायता का अनुरोध तैयार कर लिया है।",
        readySummary: (type, loc) => `${type} के लिए ${loc} का विवरण तैयार है। कृपया पुष्टि करें।`
      },
      Telugu: {
        askLocation: "నేను మీ ఫిర్యాదును నమోదు చేయడంలో సహాయం చేస్తాను. ఇది ఏ వీధి లేదా ప్రాంతంలో ఉందో దయచేసి చెప్పండి?",
        askDetails: "దయచేసి సమస్య గురించి మరిన్ని వివరాలు చెప్పండి.",
        readyCivic: "మీ అధికారిక ఫిర్యాదు డ్రాఫ్ట్ సిద్ధమైంది. దయచేసి వివరాలను సమీక్షించండి.",
        readyHealth: "మీ హాస్పిటల్ OPD అపాయింట్‌మెంట్ వివరాలు సిద్ధమయ్యాయి.",
        readyEducation: "మీ స్కాలర్‌షిప్ డాక్యుమెంట్ల జాబితా సిద్ధమైంది.",
        readyBusiness: "మీ వ్యాపార ఖాతా వివరాలు నమోదు చేయబడ్డాయి.",
        readyEveryday: "మీ అభ్యర్థన సిద్ధమైంది.",
        readySummary: (type, loc) => `${loc} లో ${type} కోసం అభ్యర్థన సిద్ధంగా ఉంది.`
      },
      Tamil: {
        askLocation: "உங்கள் புகாரை பதிவு செய்ய நான் உதவுகிறேன். இது எந்த தெரு அல்லது பகுதியில் உள்ளது?",
        askDetails: "பிரச்சனை பற்றி மேலும் சில விவரங்களை கூற முடியுமா?",
        readyCivic: "உங்கள் அதிகாரப்பூர்வ புகார் வரைவு தயாராக உள்ளது. தயவுசெய்து மதிப்பாய்வு செய்யவும்.",
        readyHealth: "உங்கள் மருத்துவமனை முன்பதிவு விவரங்கள் தயாராக உள்ளன.",
        readyEducation: "உங்கள் கல்வி உதவித்தொகை பட்டியல் தயாராக உள்ளது.",
        readyBusiness: "உங்கள் வணிக கணக்கு விவரங்கள் பதிவு செய்யப்பட்டுள்ளன.",
        readyEveryday: "உங்கள் கோரிக்கை தயாராக உள்ளது.",
        readySummary: (type, loc) => `${loc} பகுதியில் ${type} கோரிக்கை தயாராக உள்ளது.`
      },
      Kannada: {
        askLocation: "ನಿಮ್ಮ ದೂರನ್ನು ದಾಖಲಿಸಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಇದು ಯಾವ ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶದಲ್ಲಿದೆ?",
        askDetails: "ದಯವಿಟ್ಟು ಸಮಸ್ಯೆಯ ಬಗ್ಗೆ ಹೆಚ್ಚಿನ ವಿವರಗಳನ್ನು ತಿಳಿಸಿ.",
        readyCivic: "ನಿಮ್ಮ ಅಧಿಕೃತ ದೂರಿನ ಕರಡು ಸಿದ್ಧವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.",
        readyHealth: "ನಿಮ್ಮ ಆಸ್ಪತ್ರೆ OPD ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಿದ್ಧವಾಗಿದೆ.",
        readyEducation: "ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿವೇತನ ದಾಖಲೆಗಳ ಪಟ್ಟಿ ಸಿದ್ಧವಾಗಿದೆ.",
        readyBusiness: "ನಿಮ್ಮ ವ್ಯಾಪಾರ ಖಾತೆ ನಮೂದು ದಾಖಲಾಗಿದೆ.",
        readyEveryday: "ನಿಮ್ಮ ವಿನಂತಿ ಸಿದ್ಧವಾಗಿದೆ.",
        readySummary: (type, loc) => `${loc} ನಲ್ಲಿ ${type} ವಿನಂತಿ ಸಿದ್ಧವಾಗಿದೆ.`
      },
      Malayalam: {
        askLocation: "നിങ്ങളുടെ പരാതി രേഖപ്പെടുത്താൻ ഞാൻ സഹായിക്കാം. ഇത് ഏത് സ്ഥലത്താണ്?",
        askDetails: "പ്രശ്നത്തെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങൾ നൽകാമോ?",
        readyCivic: "നിങ്ങളുടെ ഔദ്യോഗിക പരാതി തയ്യാറാക്കിയിട്ടുണ്ട്. ദയവായി പരിശോധിക്കുക.",
        readyHealth: "നിങ്ങളുടെ ആശുപത്രി അപ്പോയിന്റ്മെന്റ് തയ്യാറായി.",
        readyEducation: "നിങ്ങളുടെ സ്കോളർഷിപ്പ് വിവരങ്ങൾ തയ്യാറാണ്.",
        readyBusiness: "നിങ്ങളുടെ ബിസിനസ്സ് വിവരങ്ങൾ രേഖപ്പെടുത്തി.",
        readyEveryday: "നിങ്ങളുടെ അഭ്യർത്ഥന തയ്യാറാണ്.",
        readySummary: (type, loc) => `${loc} ലെ ${type} അഭ്യർത്ഥന തയ്യാറാണ്.`
      },
      Bengali: {
        askLocation: "আমি আপনার অভিযোগ নথিভুক্ত করতে সাহায্য করছি। এটি কোন রাস্তা বা এলাকায় অবস্থিত?",
        askDetails: "সমস্যাটি সম্পর্কে আরও কিছু বিবরণ দিন।",
        readyCivic: "আপনার অভিযোগের খসড়া তৈরি করা হয়েছে। অনুগ্রহ করে পর্যালোচনা করুন।",
        readyHealth: "আপনার হাসপাতালের ওপিডি টোকেন অনুরোধ প্রস্তুত।",
        readyEducation: "আপনার স্কলারশিপ নথির তালিকা প্রস্তুত।",
        readyBusiness: "আপনার ব্যবসায়িক খাতার হিসাব যুক্ত হয়েছে।",
        readyEveryday: "আপনার অনুরোধ প্রস্তুত হয়েছে।",
        readySummary: (type, loc) => `${loc} এ ${type} এর অনুরোধ প্রস্তুত।`
      },
      Marathi: {
        askLocation: "मी आपली तक्रार नोंदवण्यासाठी मदत करतो. ही जागा कोणत्या रस्त्यावर किंवा भागात आहे?",
        askDetails: "कृपया समस्येबद्दल थोडे अधिक तपशील सांगा.",
        readyCivic: "आपल्या अधिकृत तक्रारीचा मसुदा तयार झाला आहे. कृपया तपासा.",
        readyHealth: "आपल्या रुग्णालय ओपीडी अपॉइंटमेंटची नोंद तयार आहे.",
        readyEducation: "आपल्या शिष्यवृत्ती कागदपत्रांची यादी तयार आहे.",
        readyBusiness: "आपल्या व्यापार खात्यातील नोंद पूर्ण झाली आहे.",
        readyEveryday: "आपली विनंती तयार आहे.",
        readySummary: (type, loc) => `${loc} येथील ${type} साठी विनंती तयार आहे.`
      },
      Gujarati: {
        askLocation: "હું આ ફરિયાદ નોંધવામાં તમારી મદદ કરીશ. કૃપા કરીને જણાવો કે તે કયા રસ્તા, વિસ્તાર કે સ્થળે આવેલું છે?",
        askDetails: "કૃપા કરીને સમસ્યા વિશે થોડી વધુ વિગત આપો.",
        readyCivic: "મેં તમારો સત્તાવાર ફરિયાદ મુસદ્દો તૈયાર કર્યો છે. કૃપા કરીને વિગતો તપાસો.",
        readyHealth: "મેં તમારા હોસ્પિટલ ઓપીડી ટોકનની વિનંતી તૈયાર કરી છે. કૃપા કરીને વિગત જુઓ.",
        readyEducation: "મેં તમારી શિષ્યવૃત્તિ દસ્તાવેજોની યાદી તૈયાર કરી છે.",
        readyBusiness: "મેં તમારા ખાતાવહીમાં આ નોંધ ઉમેરી છે. કૃપા કરીને જુઓ.",
        readyEveryday: "તમારી વિનંતી તૈયાર થઈ ગઈ છે.",
        readySummary: (type, loc) => `${loc} ખાતે ${type} માટે વિનંતી તૈયાર છે.`
      },
      Punjabi: {
        askLocation: "ਮੈਂ ਤੁਹਾਡੀ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰਵਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰਾਂਗਾ। ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕਿ ਇਹ ਕਿਸ ਗਲੀ ਜਾਂ ਖੇਤਰ ਵਿੱਚ ਹੈ?",
        askDetails: "ਕਿਰਪਾ ਕਰਕੇ ਸਮੱਸਿਆ ਬਾਰੇ ਥੋੜ੍ਹਾ ਹੋਰ ਵਿਸਥਾਰ ਨਾਲ ਦੱਸੋ।",
        readyCivic: "ਤੁਹਾਡਾ ਅਧਿਕਾਰਤ ਸ਼ਿਕਾਇਤ ਖਰੜਾ ਤਿਆਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਵੇਰਵਿਆਂ ਦੀ ਸਮੀਖਿਆ ਕਰੋ।",
        readyHealth: "ਹਸਪਤਾਲ ਓਪੀਡੀ ਅਪਾਇੰਟਮੈਂਟ ਦੀ ਬੇਨਤੀ ਤਿਆਰ ਹੈ। ਵੇਰਵੇ ਦੇਖੋ।",
        readyEducation: "ਤੁਹਾਡੀ ਵਜ਼ੀਫ਼ਾ ਦਸਤਾਵੇਜ਼ ਸੂਚੀ ਤਿਆਰ ਹੈ।",
        readyBusiness: "ਵਪਾਰਕ ਖਾਤੇ ਵਿੱਚ ਇਹ ਐਂਟਰੀ ਦਰਜ ਕਰ ਲਈ ਗਈ ਹੈ।",
        readyEveryday: "ਤੁਹਾਡੀ ਬੇਨਤੀ ਤਿਆਰ ਹੈ।",
        readySummary: (type, loc) => `${loc} ਵਿਖੇ ${type} ਲਈ ਬੇਨਤੀ ਤਿਆਰ ਹੈ।`
      },
      Odia: {
        askLocation: "ମୁଁ ଆପଣଙ୍କ ଅଭିଯୋଗ ପଞ୍ଜୀକରଣ କରିବାରେ ସାହାଯ୍ୟ କରିବି। ଏହା କେଉଁ ରାସ୍ତା ବା ଅଞ୍ଚଳରେ ଅବସ୍ଥିତ ଦୟାକରି କୁହନ୍ତୁ?",
        askDetails: "ଦୟାକରି ସମସ୍ୟା ବିଷୟରେ ଅଧିକ ବିବରଣୀ ପ୍ରଦାନ କରନ୍ତୁ।",
        readyCivic: "ଆପଣଙ୍କ ଅଭିଯୋଗ ଡ୍ରାଫ୍ଟ ପ୍ରସ୍ତୁତ ହୋଇଛି। ଦୟାକରି ଯାଞ୍ଚ କରନ୍ତୁ।",
        readyHealth: "ଡାକ୍ତରଖାନା ଓପିଡି ଟୋକେନ୍ ଅନୁରୋଧ ପ୍ରସ୍ତୁତ ହୋଇଛି।",
        readyEducation: "ଛାତ୍ରବୃତ୍ତି ଦସ୍ତାବିଜ ତାଲିକା ପ୍ରସ୍ତୁତ ହୋଇଛି।",
        readyBusiness: "ବାଣିଜ୍ୟ ଖାତାରେ ଏହି ଏଣ୍ଟ୍ରି ଲିପିବଦ୍ଧ କରାଯାଇଛି।",
        readyEveryday: "ଆପଣଙ୍କ ଅନୁରୋଧ ପ୍ରସ୍ତୁତ ହୋଇଛି।",
        readySummary: (type, loc) => `${loc} ରେ ${type} ପାଇଁ ଅନୁରୋଧ ପ୍ରସ୍ତୁତ ହୋଇଛି।`
      },
      Urdu: {
        askLocation: "میں اس شکایت کو درج کروانے میں آپ کی مدد کروں گا۔ براہ کرم بتائیں یہ کس سڑک یا علاقے میں واقع ہے؟",
        askDetails: "براہ کرم اس مسئلے کے بارے میں مزید تفصیل بتائیں۔",
        readyCivic: "آپ کی شکایت کا سرکاری مسودہ تیار ہو چکا ہے۔ براہ کرم تفصیلات کا جائزہ لیں۔",
        readyHealth: "ہسپتال او پی ڈی اپائنٹمنٹ کی تفصیلات تیار ہیں۔",
        readyEducation: "وظیفے کے لیے ضروری دستاویزات کی فہرست تیار ہے۔",
        readyBusiness: "کاروباری کھاتے میں یہ اندراج محفوظ کر لیا گیا ہے۔",
        readyEveryday: "آپ کی درخواست تیار ہے۔",
        readySummary: (type, loc) => `${loc} میں ${type} کے لیے درخواست تیار ہے۔`
      }
    };

    const L = translations[language] || translations.Hindi;

    // Detect target domain if not explicitly passed or if general
    let domain = categoryId;
    if (!domain || domain === 'general') {
      if (
        text.includes('light') || text.includes('pothole') || text.includes('road') || text.includes('water') ||
        text.includes('garbage') || text.includes('कचरा') || text.includes('बिजली का खंभा') || text.includes('सड़क') ||
        text.includes('దీపం') || text.includes('లైట్') || text.includes('రోడ్డు') || text.includes('చెత్త') || text.includes('నీరు') || text.includes('ఫిర్యాదు') ||
        text.includes('தெருவிளக்கு') || text.includes('விளக்கு') || text.includes('சாலை') || text.includes('குப்பை') || text.includes('தண்ணீர்') || text.includes('புகார்') ||
        text.includes('complaint') || text.includes('broken') || text.includes('pani cheyatledu')
      ) {
        domain = 'civic';
      } else if (text.includes('doctor') || text.includes('hospital') || text.includes('opd') || text.includes('medicine') || text.includes('appointment') || text.includes('डॉक्टर') || text.includes('अस्पताल') || text.includes('దవాఖాన') || text.includes('వైద్యుడు') || text.includes('மருத்துவர்')) {
        domain = 'health';
      } else if (text.includes('wheat') || text.includes('mandi') || text.includes('crop') || text.includes('kisan') || text.includes('किसान') || text.includes('రైతు') || text.includes('விவசாயி')) {
        domain = 'kisan';
      } else if (text.includes('scholarship') || text.includes('छात्रवृत्ति') || text.includes('స్కాలర్‌షిప్') || text.includes('கல்வி உதவித்தொகை')) {
        domain = 'education';
      } else if (text.includes('khata') || text.includes('sales') || text.includes('udhar') || text.includes('gst') || text.includes('credit') || text.includes('ledger') || text.includes('खाता') || text.includes('ఖాతా') || text.includes('விற்பனை')) {
        domain = 'business';
      } else if (text.includes('bill') || text.includes('cylinder') || text.includes('gas') || text.includes('सिलेंडर') || text.includes('గ్యాస్') || text.includes('மின் கட்டணம்')) {
        domain = 'utilities';
      } else if (text.includes('train') || text.includes('bus') || text.includes('pnr') || text.includes('ट्रेन') || text.includes('రైలు') || text.includes('பேருந்து')) {
        domain = 'transit';
      } else {
        domain = 'general';
      }
    }

    // --- DOMAIN 0: GENERAL CONVERSATIONAL ASSISTANT ---
    if (domain === 'general') {
      const generalReplies = {
        English: `I understand your query: "${message}". In offline mode, my general knowledge is limited, but when online I can explain educational topics, write and debug code, answer general knowledge, translate between languages, and hold multi-turn conversations. If you want to file a civic complaint, book a hospital appointment, or check schemes, please let me know!`,
        Hindi: `मैंने आपका प्रश्न समझा: "${message}"। ऑफ़लाइन मोड में सामान्य ज्ञान सीमित है। ऑनलाइन होने पर मैं पढ़ाई, विज्ञान, कोडिंग और सामान्य ज्ञान पर विस्तृत उत्तर दे सकता हूँ। यदि आपको कोई सरकारी सेवा या शिकायत दर्ज करनी है, तो बताएँ!`,
        Telugu: `మీ ప్రశ్న నాకు అర్థమైంది: "${message}". ఆఫ్‌లైన్ మోడ్‌లో సాధారణ సమాచారం పరిమితంగా ఉంది. ఆన్‌లైన్ ఉన్నప్పుడు విద్య, ప్రోగ్రామింగ్, సైన్స్ మరియు సాధారణ అంశాలపై వివరంగా సమాధానం ఇవ్వగలను. మీకు ఏదైనా పౌర సేవ లేదా ఫిర్యాదు నమోదు చేయాలంటే దయచేసి చెప్పండి!`,
        Tamil: `உங்கள் கேள்வி எனக்குப் புரிந்தது: "${message}". ஆஃப்லைன் பயன்முறையில் பொதுவான தகவல்கள் குறைவாகவே உள்ளன. ஆன்லைனில் இருக்கும்போது கல்வி, கோடிங் மற்றும் பொது அறிவுக் கேள்விகளுக்கு விரிவான பதில்களை வழங்க முடியும்.`,
        Kannada: `ನಿಮ್ಮ ಪ್ರಶ್ನೆ ನನಗೆ ಅರ್ಥವಾಯಿತು: "${message}". ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಸೀಮಿತವಾಗಿದೆ. ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಶಿಕ್ಷಣ, ಕೋಡಿಂಗ್ ಮತ್ತು ಸಾಮಾನ್ಯ ವಿಷಯಗಳ ಬಗ್ಗೆ ವಿವರವಾದ ಉತ್ತರ ನೀಡಬಲ್ಲೆ.`,
        Malayalam: `നിങ്ങളുടെ ചോദ്യം എനിക്ക് മനസ്സിലായി: "${message}". ഓഫ്‌ലൈൻ മോഡിൽ പൊതുവിവരങ്ങൾ പരിമിതമാണ്. ഓൺലൈനിൽ ആയിരിക്കുമ്പോൾ പഠനം, കോഡിംഗ്, പൊതുവിജ്ഞാനം എന്നിവയെക്കുറിച്ച് വിശദമായി സംസാരിക്കാം.`,
        Bengali: `আপনার প্রশ্নটি আমি বুঝতে পেরেছি: "${message}"। অফলাইন মোডে সীমিত তথ্য রয়েছে। অনলাইন থাকলে শিক্ষা, কোডিং এবং সাধারণ জ্ঞানের বিস্তারিত উত্তর দিতে পারি।`,
        Marathi: `मला तुमचा प्रश्न समजला: "${message}". ऑफलाइन मोडमध्ये माहिती मर्यादित आहे. ऑनलाइन असताना शिक्षण, कोडिंग आणि सामान्य ज्ञानावर सविस्तर उत्तर देऊ शकतो.`
      };

      const reply = generalReplies[language] || generalReplies.English;
      return {
        intent: 'general_conversation',
        categoryId: 'general',
        missingFields: [],
        previewReady: false,
        replyText: reply,
        source: 'offline_fallback',
        provider: 'KaryaVaani Indic Engine (Offline)'
      };
    }

    // Contextual full-conversation text to retain entities across multi-turn exchanges
    const fullConversationText = (message + ' ' + conversationHistory.map(m => m.content).join(' ')).toLowerCase();

    // Extract location entity
    let location = null;
    const genericPlaceKeywords = ['house', 'home', 'area', 'broken', 'light', 'there is', 'there are', 'damage', 'problem', 'गली', 'घर', 'मकान', 'इलाके में', 'ఇంటి', 'ఇల్లు', 'మా ఏరియా', 'వీడు', 'தெருவில்', 'என் தெரு', 'எங்கள்'];

    const locMatches = [
      // English preposition: "near <location>", "at <location>", "in <location>"
      /(?:in|at|near|near the)\s+([a-zA-Z0-9\s,]{3,40})/i,
      // Hindi postposition: "<location> के पास", "<location> में स्थित", "<location> चौराहे पर"
      /([a-zA-Z0-9\u0900-\u097F\s,]{3,40})\s+(?:के पास|में स्थित|इलाके में|चौराहे पर)/i,
      // Telugu postposition: "<location> వద్ద", "<location> దగ్గర", "<location> లో", "<location> daggara"
      /([a-zA-Z0-9\u0C00-\u0C7F\s,]{3,40})\s+(?:వద్ద|దగ్గర|daggara|vadda)/i,
      // Tamil postposition: "<location> அருகில்", "<location> பகுதியில்"
      /([a-zA-Z0-9\u0B80-\u0BFF\s,]{3,40})\s+(?:அருகில்|பகுதியில்)/i,
      // Explicit ward or street landmark indicators
      /(?:ward|वार्ड|వార్డు|வட்டம்)\s*([0-9a-zA-Z\u0900-\u097F\u0C00-\u0C7F\s,]+)/i,
      /([a-zA-Z0-9\u0900-\u097F\u0C00-\u0C7F\u0B80-\u0BFF\s,]{3,40}(?:road|street|nagar|colony|రోడ్డు|నగర్|కాలనీ|सड़क|मार्ग|नगर|காலனி|தெரு|அவென்யூ|நகர்)[^\.,]*)/i
    ];

    for (const rx of locMatches) {
      const match = message.match(rx);
      if (match && match[1]) {
        const candidate = match[1].trim();
        const isGeneric = genericPlaceKeywords.some(g => candidate.toLowerCase().includes(g.toLowerCase()));
        if (!isGeneric && candidate.length >= 3 && !candidate.toLowerCase().startsWith('my ') && !candidate.toLowerCase().startsWith('our ') && !candidate.toLowerCase().startsWith('maa ')) {
          location = candidate;
          break;
        }
      }
    }

    // Check conversation history for previously provided location
    if (!location && conversationHistory.length > 0) {
      for (const m of conversationHistory) {
        if (m.sender === 'user' && m.content !== message) {
          for (const rx of locMatches) {
            const match = m.content.match(rx);
            if (match && match[1]) {
              const candidate = match[1].trim();
              const isGeneric = genericPlaceKeywords.some(g => candidate.toLowerCase().includes(g.toLowerCase()));
              if (!isGeneric && candidate.length >= 3 && !candidate.toLowerCase().startsWith('my ') && !candidate.toLowerCase().startsWith('our ') && !candidate.toLowerCase().startsWith('maa ')) {
                location = candidate;
                break;
              }
            }
          }
        }
      }
    }

    // --- DOMAIN 1: CIVIC SERVICES WORKFLOW ---
    if (domain === 'civic') {
      const isStreetlight = fullConversationText.includes('light') || fullConversationText.includes('बत्ती') || fullConversationText.includes('खंभा') || fullConversationText.includes('streetlight') || fullConversationText.includes('దీపం') || fullConversationText.includes('లైట్') || fullConversationText.includes('தெருவிளக்கு') || fullConversationText.includes('விளக்கு');
      const isGarbage = fullConversationText.includes('garbage') || fullConversationText.includes('trash') || fullConversationText.includes('waste') || fullConversationText.includes('कचरा') || fullConversationText.includes('చెత్త') || fullConversationText.includes('குப்பை');
      const isRoad = fullConversationText.includes('road') || fullConversationText.includes('pothole') || fullConversationText.includes('damage') || fullConversationText.includes('सड़क') || fullConversationText.includes('गड्ढा') || fullConversationText.includes('రోడ్డు') || fullConversationText.includes('గుంత') || fullConversationText.includes('சாலை');
      const isWater = fullConversationText.includes('water') || fullConversationText.includes('leak') || fullConversationText.includes('पानी') || fullConversationText.includes('नल') || fullConversationText.includes('నీరు') || fullConversationText.includes('పైపు') || fullConversationText.includes('தண்ணீர்');

      const serviceType = isGarbage ? 'Garbage Clearance Complaint'
        : isRoad ? 'Road & Pothole Repair Complaint'
        : isWater ? 'Water Pipeline Supply Issue'
        : 'Streetlight Repair Complaint';

      // If location is missing, ask follow-up clarification question
      if (!location) {
        return {
          intent: 'civic_complaint_initiation',
          categoryId: 'civic',
          missingFields: ['location'],
          clarificationQuestion: L.askLocation,
          previewReady: false,
          replyText: L.askLocation,
          source: 'offline_fallback',
          provider: 'KaryaVaani Indic Engine (Offline)'
        };
      }

      // If location is provided, generate structured request preview
      const title = `${serviceType} — ${location}`;
      return {
        intent: 'civic_complaint_ready',
        categoryId: 'civic',
        missingFields: [],
        previewReady: true,
        replyText: L.readyCivic,
        source: 'offline_fallback',
        provider: 'KaryaVaani Indic Engine (Offline)',
        preview: {
          title,
          serviceType,
          categoryId: 'civic',
          description: message,
          location: location || `${userProfile.city || 'Bangalore'} Municipal Ward`,
          priority: isWater ? 'high' : 'medium',
          fields: [
            { key: 'category', label: 'Service Category', value: 'Civic Services • Municipal Corporation' },
            { key: 'type', label: 'Request Type', value: serviceType },
            { key: 'location', label: 'Reported Location', value: location },
            { key: 'applicant', label: 'Applicant Details', value: `${userProfile.name || 'Citizen'} • ${userProfile.phone || '+91 98765 43210'}` },
            { key: 'sla', label: 'Expected SLA', value: '48 Hours Resolution' }
          ],
          spokenSummary: L.readySummary(serviceType, location)
        }
      };
    }

    // --- DOMAIN 2: HEALTHCARE WORKFLOW ---
    if (domain === 'health') {
      const hospital = text.includes('aiims') ? 'AIIMS Hospital' : 'District Govt Hospital';
      const dept = text.includes('eye') ? 'Ophthalmology (Eye Dept)' : text.includes('heart') ? 'Cardiology' : 'General Medicine';
      
      const serviceType = 'Hospital OPD Token Booking';
      const title = `${hospital} OPD Token (${dept})`;

      return {
        intent: 'health_opd_booking',
        categoryId: 'health',
        missingFields: [],
        previewReady: true,
        replyText: L.readyHealth,
        source: 'offline_fallback',
        provider: 'KaryaVaani Indic Engine (Offline)',
        preview: {
          title,
          serviceType,
          categoryId: 'health',
          description: `OPD Appointment Token for ${dept} at ${hospital}`,
          location: `${hospital}, OPD Block`,
          priority: 'medium',
          fields: [
            { key: 'hospital', label: 'Hospital', value: hospital },
            { key: 'department', label: 'Department / Clinic', value: dept },
            { key: 'patient', label: 'Patient Name', value: userProfile.name || 'Citizen' },
            { key: 'abha', label: 'ABHA Health ID', value: 'Linked with Aadhaar (Verified)' },
            { key: 'disclaimer', label: 'Medical Notice', value: 'KaryaVaani assists with scheduling. We do not provide medical diagnoses.' }
          ],
          spokenSummary: `Hospital token booking request prepared for ${dept} at ${hospital}.`
        }
      };
    }

    // --- DOMAIN 3: EDUCATION & SCHOLARSHIPS WORKFLOW ---
    if (domain === 'education') {
      const isScholarship = text.includes('scholarship') || text.includes('छात्रवृत्ति');
      const serviceType = isScholarship ? 'Government Post-Matric Scholarship' : 'College Admission Document Guide';
      const title = isScholarship ? 'Post-Matric Scholarship Guidance' : 'Higher Education Admission Form';

      return {
        intent: 'education_scholarship_assistance',
        categoryId: 'education',
        missingFields: [],
        previewReady: true,
        replyText: L.readyEducation,
        source: 'offline_fallback',
        provider: 'KaryaVaani Indic Engine (Offline)',
        preview: {
          title,
          serviceType,
          categoryId: 'education',
          description: message,
          location: 'National Scholarship Portal (NSP)',
          priority: 'medium',
          fields: [
            { key: 'scheme', label: 'Scheme Name', value: 'Post-Matric Scholarship for Higher Education' },
            { key: 'eligibility', label: 'Eligibility', value: 'Family income below ₹2.5 Lakhs annually' },
            { key: 'documents', label: 'Required Documents', value: 'Marksheet, Income Certificate, Caste Certificate, Aadhaar' },
            { key: 'applicant', label: 'Student / Applicant', value: userProfile.name || 'Citizen' }
          ],
          spokenSummary: `Scholarship eligibility guide and document checklist prepared for ${userProfile.name || 'student'}.`
        }
      };
    }

    // --- DOMAIN 4: SMALL BUSINESS & KHATA WORKFLOW ---
    if (domain === 'business') {
      // Extract amounts
      const amountMatch = message.match(/(?:₹|rs\.?|rupees|amount of)\s*([0-9,]+)/i);
      const amount = amountMatch ? `₹${amountMatch[1]}` : '₹1,200';

      const serviceType = 'Voice Sales & Udhar Ledger Entry';
      const title = `Daily Sales Ledger Entry (${amount})`;

      return {
        intent: 'business_ledger_entry',
        categoryId: 'business',
        missingFields: [],
        previewReady: true,
        replyText: L.readyBusiness,
        source: 'offline_fallback',
        provider: 'KaryaVaani Indic Engine (Offline)',
        preview: {
          title,
          serviceType,
          categoryId: 'business',
          description: message,
          location: 'Digital Voice Khata',
          priority: 'low',
          fields: [
            { key: 'type', label: 'Transaction Type', value: 'Cash Sales & Customer Credit Ledger' },
            { key: 'amount', label: 'Recorded Amount', value: amount },
            { key: 'ledger', label: 'Ledger Category', value: 'Kirana & Retail Sales' },
            { key: 'action', label: 'Next Action', value: 'Draft WhatsApp customer reminder' }
          ],
          spokenSummary: `Recorded ledger entry of ${amount}. Ready to save to your Khata.`
        }
      };
    }

    // --- DOMAIN 5: EVERYDAY ASSISTANCE & KISAN / UTILITY ---
    const serviceType = domain === 'kisan' ? 'Kisan Mandi & Agriculture Advisory'
      : domain === 'utilities' ? 'Utility Bill & LPG Cylinder Booking'
      : domain === 'transit' ? 'Train & Bus Travel Advisory'
      : 'Everyday Citizen Assistance';

    const title = `${serviceType} Request`;

    return {
      intent: 'everyday_assistance_ready',
      categoryId: domain,
      missingFields: [],
      previewReady: true,
      replyText: L.readyEveryday,
      source: 'offline_fallback',
      provider: 'KaryaVaani Indic Engine (Offline)',
      preview: {
        title,
        serviceType,
        categoryId: domain,
        description: message,
        location: userProfile.city || 'Local Division',
        priority: 'medium',
        fields: [
          { key: 'domain', label: 'Service Domain', value: serviceType },
          { key: 'details', label: 'Request Summary', value: message },
          { key: 'user', label: 'Citizen', value: userProfile.name || 'Citizen' }
        ],
        spokenSummary: `Your request for ${serviceType} has been prepared. Please review and confirm.`
      }
    };
  }
}

module.exports = new AIService();
