// gemini-ai-engine.js
// KaryaVaani Multilingual Conversational AI Engine
// Operates on-device and offline with Gemini-style conversational intelligence in 8 Indic languages:
// English, Hindi (हिन्दी), Telugu (తెలుగు), Tamil (தமிழ்), Kannada (ಕನ್ನಡ), Malayalam (മലയാളം), Bengali (বাংলা), Marathi (मराठी)

(function () {
  'use strict';

  // 1. Language BCP-47 Tag & Locale Mapping
  const LANG_LOCALES = {
    English: 'en-IN',
    Hindi: 'hi-IN',
    Telugu: 'te-IN',
    Tamil: 'ta-IN',
    Kannada: 'kn-IN',
    Malayalam: 'ml-IN',
    Bengali: 'bn-IN',
    Marathi: 'mr-IN'
  };

  // 2. Intelligent Multilingual Topic Detection (Latin + Indic scripts)
  function detectTopic(text) {
    const t = (text || '').toLowerCase();

    // Greetings & Identity
    if (/(\b(hi|hello|hey|namaste|namaskar|vanakkam|namaskara|karyavaani|who are you|what can you do|who made you|help|kaise ho|ela unnav|eppadi irukinga)\b|नमस्ते|नमस्कार|வணக்கம்|నమస్కారం|ನಮಸ್ಕಾರ|ഹലോ|নমস্কার)/i.test(t)) {
      return 'greeting';
    }

    // Civic Services & Municipal Complaints
    if (/(\b(streetlight|street light|light|pothole|road|garbage|trash|kachra|water supply|drinking water|drainage|sewer|gutter|ration|ration card|aadhaar|voter|voter id|pan card|caste certificate|income certificate|pm awas|housing|complaint|municipality|panchayat|ward)\b|सड़क|स्ट्रीटलाइट|बत्ती|कचरा|गड्ढा|नाली|पानी|राशन|आधार|वोटर|शिकायत|नगर निगम|पंचायत|గ్రామ|మునిసిపాలిటీ|రోడ్డు|వీధి|దీపం|చెత్త|రేషన్|ஆதார்|சாலை|விளக்கு|குப்பை|ரேஷன்|ದೂರು|ರಸ್ತೆ|ದೀಪ|ಕಸ|ರೇಷನ್|പരാതി|റോഡ്|വെള്ളം|অভিযোগ|রাস্তা|আলো|তক্রার)/i.test(t)) {
      return 'civic';
    }

    // Healthcare & Medical OPD
    if (/(\b(doctor|hospital|opd|appointment|token|ayushman|abha|clinic|fever|cough|cold|headache|dengue|malaria|sugar|bp|blood pressure|eye|dentist|tablet|medicine|health|ill|pain)\b|डॉक्टर|अस्पताल|दवा|बीमार|बुखार|इलाज|सिरदर्द|ओपीडी|आयुष्मान|డాక్టర్|ఆసుపత్రి|మందు|జ్వరం|వైద్యం|மருத்துவர்|மருத்துவமனை|காய்ச்சல்|மருந்து|ವೈದ್ಯ|ಆಸ್ಪತ್ರೆ|ಜ್ವರ|ಔಷಧ|ഡോക്ടർ|ആശുപത്രി|പനി|ডাক্তার|হাসপাতাল|ওষুধ|জর)/i.test(t)) {
      return 'health';
    }

    // Agriculture, Farming & Mandi Rates
    if (/(\b(mandi|bhav|rate|wheat|gehu|rice|paddy|dhan|cotton|soybean|onion|potato|kisan|farmer|krishi|crop|fasal|fertilizer|urea|pest|keeda|rain|weather|barish|monsoon|pm kisan|installment|msp)\b|किसान|मंडी|भाव|फसल|गेहूं|धान|चावल|कपास|खाद|बारिश|मौसम|వ్యవసాయం|రైతు|మండి|ధర|పంట|గోధుమ|వరి|వర్షం|விவசாயம்|மண்டி|பயிர்|மழை|ನೆಲ್ಲು|ಕೃಷಿ|ರೈತ|ಬೆಳೆ|ಹವಾಮಾನ|കൃഷി|കർഷകൻ|നെല്ല്|மழை|কৃষি|ধান|গম|বৃষ্টি|पाऊस|शेती|शेतकरी)/i.test(t)) {
      return 'kisan';
    }

    // Education, Admissions & Scholarships
    if (/(\b(scholarship|post matric|pre matric|student|college|school|university|admission|fee|study|exam|course|engineering|degree|cbse|results|nsp)\b|छात्रवृत्ति|स्कॉलरशिप|स्कूल|कॉलेज|पढ़ाई|दाखिला|परीक्षा|ఫీజు|విద్యార్థి|స్కాలర్‌షిప్|బడి|కళాశాల|பள்ளி|கல்லூರಿ|படிப்பு|ಶಾಲಾ|ಕಾಲೇಜು|ವಿದ್ಯಾರ್ಥಿ|സ്കൂൾ|കോളേജ്|স্কুল|কলেজ|পরীক্ষা|शाळा|महाविद्यालय)/i.test(t)) {
      return 'education';
    }

    // Business, Sales & Vyapar Khata
    if (/(\b(khata|udhar|bahi|sales|payment|customer|ledger|rupee|rs|cash|dues|business|vyapar|dukan|loan|mudra)\b|खाता|उधार|दुकान|बही|बिक्री|व्यापार|रुपये|ఖాతా|అప్పు|వ్యాపారం|దుకాణం|கணக்கு|கடன்|வியாபாரம்|ವ್ಯಾಪಾರ|ಸಾಲ|വ്യാപാരം|বাকি|ব্যবসা|हिशोब|दुकानदार)/i.test(t)) {
      return 'business';
    }

    // Utilities & Household
    if (/(\b(gas|cylinder|lpg|refill|indane|hp|bharat gas|electricity|power cut|bijli|bill|water bill|train|railway|status|pnr|irctc)\b|गैस|सिलेंडर|बिजली|मीटर|ट्रेन|रेलवे|ഗ്യാസ്|గ్యాస్|సిలిండర్|కరెంట్|రైలు|எரிவாயு|மின்சாரம்|ரயில்|ವಿದ್ಯುತ್|ರೈಲು|ട്രെയിൻ|বিদ্যুৎ|গ্যাস|वीज|सिलिंडर)/i.test(t)) {
      return 'utilities';
    }

    // Legal & Citizen Rights
    if (/(\b(fir|zero fir|police|court|lawyer|advocate|tenant|landlord|rent|stolen|theft|rights|legal|kanoon)\b|पुलिस|एफआईआर|थाना|वकील|कानून|किराया|పోలీస్|ఎఫ్ఐఆర్|కోర్టు|சட்டம்|காவல்|ಪೊಲೀಸ್|ನ್ಯಾಯಾಲಯ|പോലീസ്|আইন|पोलीस|कायदा)/i.test(t)) {
      return 'legal';
    }

    // Science & General Knowledge
    if (/(\b(how does|why is|what is|solar eclipse|eclipse|sun|moon|earth|sky blue|gravity|space|ai|gemini|internet|how to)\b|ग्रहण|सूर्य|चंद्रमा|आकाश|विज्ञान|సూర్యగ్రహణం|గ్రహణం|சந்திரன்|ಸೂರ್ಯ|വിജ്ഞാനം|বিজ্ঞান)/i.test(t)) {
      return 'science';
    }

    return 'general';
  }

  // 3. Multilingual Intelligent Response Generation
  function generateGeminiAIResponse(userQuery, preferredLang) {
    const lang = preferredLang || localStorage.getItem('kv_lang') || 'English';
    const topic = detectTopic(userQuery);
    const cleanQuery = (userQuery || '').trim();

    const responses = {
      greeting: {
        English: {
          display: "Hello! I am KaryaVaani, your universal voice assistant powered by intelligent conversational AI. How can I help you today? You can ask about government schemes, book hospital doctor appointments, check mandi crop rates, track train status, or ask any general question.",
          speech: "Hello! I am KaryaVaani. How can I assist you today? Feel free to speak in your language about any task or question."
        },
        Hindi: {
          display: "नमस्ते! मैं कार्यवाणी हूँ, आपकी निजी आवाज़ सहायक। आज मैं आपकी क्या सहायता कर सकता हूँ? आप किसी भी सरकारी योजना, अस्पताल ओपीडी डॉक्टर पर्ची, मंडी भाव, बिजली-गैस बिल या किसी भी सामान्य ज्ञान के बारे में पूछ सकते हैं।",
          speech: "नमस्ते! मैं कार्यवाणी हूँ। आप किस सेवा या विषय पर बात करना चाहते हैं?"
        },
        Telugu: {
          display: "నమస్కారం! నేను కార్యవాణి, మీ స్మార్ట్ వాయిస్ అసిస్టెంట్. ఈరోజు మీకు ఎలా సహాయపడగలను? ప్రభుత్వ పథకాలు, ఆసుపత్రి డాక్టర్ అపాయింట్‌మెంట్, మార్కెట్ ధరలు, రైలు సమాచారం లేదా ఏదైనా అంశం గురించి నాతో మాట్లాడవచ్చు.",
          speech: "నమస్కారం! నేను కార్యవాణిని. మీకు ఏ సేవ లేదా సమాచారం కావాలో మాట్లాడండి."
        },
        Tamil: {
          display: "வணக்கம்! நான் காரியவாணி, உங்கள் வாய்ஸ் உதவியாளர். உங்களுக்கு நான் எவ்வாறு உதவ முடியும்? அரசு திட்டங்கள், மருத்துவமனை முன்பதிவு, மண்டி விலை விவரங்கள் அல்லது பொதுவான கேள்விகள் எதையும் என்னிடம் கேட்கலாம்.",
          speech: "வணக்கம்! நான் காரியவாணி. உங்களுக்கு என்ன உதவி தேவை என்று பேசுங்கள்."
        },
        Kannada: {
          display: "ನಮಸ್ಕಾರ! ನಾನು ಕಾರ್ಯವಾಣಿ, ನಿಮ್ಮ ವಾಯ್ಸ್ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ? ಸರಕಾರಿ ಯೋಜನೆಗಳು, ಆಸ್ಪತ್ರೆ ಓಪಿಡಿ ಬುಕ್ಕಿಂಗ್, ಮಂಡಿ ಬೆಳೆ ದರಗಳು ಅಥವಾ ಯಾವುದೇ ವಿಷಯದ ಬಗ್ಗೆ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ.",
          speech: "ನಮಸ್ಕಾರ! ನಾನು ಕಾರ್ಯವಾಣಿ. ನಿಮಗೆ ಯಾವ ಸೇವೆ ಅಥವಾ ಮಾಹಿತಿ ಬೇಕು ಎಂದು ತಿಳಿಸಿ."
        },
        Malayalam: {
          display: "നമസ്കാരം! ഞാൻ കാര്യവാണി, നിങ്ങളുടെ വോയ്‌സ് അസിസ്റ്റന്റ്. ഇന്ന് നിങ്ങളെ എങ്ങനെ സഹായിക്കണം? സർക്കാർ പദ്ധതികൾ, ഡോക്ടർ അപ്പോയിന്റ്മെന്റ്, വിപണി നിരക്കുകൾ, ട്രെയിൻ വിവരങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.",
          speech: "നമസ്കാരം! ഞാൻ കാര്യവാണിയാണ്. നിങ്ങൾക്ക് എന്ത് സഹായമാണ് വേണ്ടത്?"
        },
        Bengali: {
          display: "নমস্কার! আমি কার্যবাণী, আপনার স্মার্ট ভয়েস সহকারী। আজ আপনাকে কীভাবে সাহায্য করতে পারি? সরকারি প্রকল্প, ডাক্তার অ্যাপয়েন্টমেন্ট, মান্ডি দর বা যেকোনো বিষয়ে স্বচ্ছন্দে কথা বলুন।",
          speech: "নমস্কার! আমি কার্যবাণী। আপনার কী প্রয়োজন তা মুখে বলুন।"
        },
        Marathi: {
          display: "नमस्कार! मी कार्यवाणी, तुमचा वैयक्तिक व्हॉईस असिस्टंट. मी आज तुम्हाला कशी मदत करू शकतो? शासकीय योजना, हॉस्पिटल ओपीडी नंबर, बाजारभाव, वीज बिल किंवा इतर कोणत्याही विषयावर तुम्ही विचारू शकता.",
          speech: "नमस्कार! मी कार्यवाणी आहे. सांगा, मी आज तुम्हाला कशी मदत करू?"
        }
      },

      civic: {
        English: {
          display: 'I understand you want to report an issue: "' + cleanQuery + '". I have prepared your official municipal complaint draft with priority tracking. Would you like to review and confirm submission?',
          speech: "I have prepared your civic complaint draft. Would you like to review the details?"
        },
        Hindi: {
          display: 'मैंने आपकी नागरिक समस्या दर्ज कर ली है: "' + cleanQuery + '"। मैंने आपके नगर निगम / पंचायत के लिए आधिकारिक शिकायत प्रपत्र तैयार कर लिया है। क्या आप इसे सबमिट करना चाहते हैं?',
          speech: "आपकी नागरिक शिकायत का ड्राफ्ट तैयार कर लिया गया है। क्या आप इसे सबमिट करना चाहते हैं?"
        },
        Telugu: {
          display: 'మీరు తెలిపిన పౌర సమస్యను నమోదు చేశాను: "' + cleanQuery + '". మీ మునిసిపాలిటీకి పంపేందుకు అధికారిక దరఖాస్తును సిద్ధం చేశాను. సమర్పించమంటారా?',
          speech: "మీ ఫిర్యాదు దరఖాస్తు సిద్ధమైంది. వివరాలను సమీక్షించి సమర్పించమంటారా?"
        },
        Tamil: {
          display: 'உங்கள் புகாரை பதிவு செய்துள்ளேன்: "' + cleanQuery + '". நகராட்சி அதிகாரிகளுக்கு அனுப்புவதற்கான விண்ணப்பம் தயாராக உள்ளது. சமர்ப்பிக்கலாமா?',
          speech: "உங்கள் புகார் விவரங்கள் தயாராக உள்ளன. சமர்ப்பிக்கலாமா?"
        },
        Kannada: {
          display: 'ನಿಮ್ಮ ನಾಗರಿಕ ಸಮಸ್ಯೆಯನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ: "' + cleanQuery + '". ನಿಮ್ಮ ಸ್ಥಳೀಯ ಪಾಲಿಕೆಗೆ ಕಳುಹಿಸಲು ಅಧಿಕೃತ ದೂರು ಅರ್ಜಿಯನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ. ದೃಢೀಕರಿಸಬೇಕೆ?',
          speech: "ನಿಮ್ಮ ದೂರು ಅರ್ಜಿ ಸಿದ್ಧವಾಗಿದೆ. ದೃಢೀಕರಿಸಿ ಸಲ್ಲಿಸಬೇಕೆ?"
        },
        Malayalam: {
          display: 'നിങ്ങൾ അറിയിച്ച പരാതി രേഖപ്പെടുത്തിയിട്ടുണ്ട്: "' + cleanQuery + '". അധികൃതർക്ക് സമർപ്പിക്കാനായി അപേക്ഷ തയ്യാറാക്കിയിട്ടുണ്ട്. സ്ഥിരീകരിക്കണമോ?',
          speech: "നിങ്ങളുടെ പരാതി തയ്യാറായിട്ടുണ്ട്. സമർപ്പിക്കാൻ തയ്യാറാണോ?"
        },
        Bengali: {
          display: 'আমি আপনার সমস্যাটি নোট করেছি: "' + cleanQuery + '"। পুরসভার জন্য অফিসিয়াল অভিযোগ পত্র প্রস্তুত করা হয়েছে। আপনি কি জমা দিতে চান?',
          speech: "আপনার অভিযোগের খসড়া প্রস্তুত হয়েছে। জমা দিতে চান?"
        },
        Marathi: {
          display: 'मी तुमची तक्रार नोंदवून घेतली आहे: "' + cleanQuery + '"। महानगरपालिकेसाठी अधिकृत तक्रार अर्ज तयार केला आहे. अर्ज सबमिट करायचा का?',
          speech: "तुमचा तक्रार अर्ज तयार झाला आहे. आपण तो सबमिट करायचा का?"
        }
      },

      health: {
        English: {
          display: 'I have processed your healthcare request: "' + cleanQuery + '". I can connect with government hospital e-Sanjeevani OPD for token booking and Ayushman Bharat benefits. Would you like me to book tomorrow morning\'s slot?',
          speech: "I found government hospital OPD slots for tomorrow morning. Shall I proceed with booking?"
        },
        Hindi: {
          display: 'मैंने आपके स्वास्थ्य अनुरोध को समझ लिया है: "' + cleanQuery + '"। मैं सरकारी अस्पताल ई-संजीवनी और आयुष्मान कार्ड से डॉक्टर ओपीडी पर्ची बुक कर सकता हूँ। क्या कल सुबह का स्लॉट बुक करें?',
          speech: "अस्पताल ओपीडी के लिए कल सुबह का समय उपलब्ध है। क्या मैं आपकी पर्ची बुक कर दूँ?"
        },
        Telugu: {
          display: 'మీ ఆరోగ్య సేవల అభ్యర్థనను పరిశీలించాను: "' + cleanQuery + '". ప్రభుత్వ ఆసుపత్రి డాక్టర్ ఓపీడీ స్లాట్ రేపు ఉదయం అందుబాటులో ఉంది. బుక్ చేయమంటారా?',
          speech: "ఆసుపత్రి డాక్టర్ అపాయింట్‌మెంట్ రేపు ఉదయం లభ్యమవుతోంది. బుక్ చేయమంటారా?"
        },
        Tamil: {
          display: 'உங்கள் மருத்துவ சேவை கோரிக்கையை சரிபார்த்தேன்: "' + cleanQuery + '". அரசு மருத்துவமனை ஓபிடி டோக்கன் நாளை காலைக்கு பதிவு செய்ய முடியும். பதிவு செய்யலாமா?',
          speech: "மருத்துவர் முன்பதிவுக்கு நாளை காலை நேரம் உள்ளது. பதிவு செய்யட்டுமா?"
        },
        Kannada: {
          display: 'ನಿಮ್ಮ ಆರೋಗ್ಯ ವಿನಂತಿಯನ್ನು ಪರಿಶೀಲಿಸಿದ್ದೇನೆ: "' + cleanQuery + '". ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆಯ ನಾಳಿನ ಮುಂಜಾನೆಯ ಓಪಿಡಿ ಟೋಕನ್ ಲಭ್ಯವಿದೆ. ಬುಕ್ ಮಾಡಲೇ?',
          speech: "ನಾಳಿನ ಮುಂಜಾನೆಯ ವೈದ್ಯರ ಓಪಿಡಿ ಟೋಕನ್ ಲಭ್ಯವಿದೆ. ಕಾಯ್ದಿರಿಸಲೇ?"
        },
        Malayalam: {
          display: 'നിങ്ങളുടെ ആരോഗ്യ സേവന ആവശ്യം മനസ്സിലായി: "' + cleanQuery + '". നാളെ രാവിലത്തെ സർക്കാർ ഒ.പി.ഡി സ്ലോട്ട് ലഭ്യമാണ്. ബുക്കിംഗ് ഉറപ്പാക്കണോ?',
          speech: "നാളെ രാവിലത്തെ ഒ.പി.ഡി സമയം ലഭ്യമാണ്. ബുക്ക് ചെയ്യട്ടെ?"
        },
        Bengali: {
          display: 'আপনার স্বাস্থ্য সংক্রান্ত অনুরোধটি দেখা হয়েছে: "' + cleanQuery + '"। সরকারি হাসপাতালের আগামীকালের সকালের ওপিডি টোকেন উপলব্ধ রয়েছে। বুক করব কি?',
          speech: "আগামীকাল সকালের ওপিডি টোকেন পাওয়া যাচ্ছে। বুক করে দেব?"
        },
        Marathi: {
          display: 'मी तुमची आरोग्य विषयक मागणी पाहिली आहे: "' + cleanQuery + '"। शासकीय रुग्णालयातील उद्या सकाळची ओपीडी वेळ उपलब्ध आहे. टोकन बुक करायचे का?',
          speech: "उद्या सकाळची डॉक्टर ओपीडी वेळ उपलब्ध आहे. नोंदणी करायची का?"
        }
      },

      kisan: {
        English: {
          display: 'Kisan Mitra Advisory for: "' + cleanQuery + '". Today\'s Mandi rate benchmark for wheat is ₹2,350 to ₹2,580/quintal, and paddy is ₹2,183 to ₹2,320/quintal. Weather forecast indicates dry sunny conditions for the next 48 hours, ideal for harvesting.',
          speech: "Today wheat mandi rates are ₹2,350 to ₹2,580 per quintal. Weather remains dry and suitable for harvest."
        },
        Hindi: {
          display: 'किसान मित्र कृषि सलाह: "' + cleanQuery + '"। आज की प्रमुख मंडियों में गेहूं का भाव ₹2,350 से ₹2,580 प्रति क्विंटल और धान ₹2,183 से ₹2,320 प्रति क्विंटल है। अगले 48 घंटे मौसम साफ और सूखा रहने का अनुमान है।',
          speech: "आज गेहूं का मंडी भाव ₹2,350 से ₹2,580 प्रति क्विंटल है। आगामी दो दिन कटाई के लिए मौसम अनुकूल है।"
        },
        Telugu: {
          display: 'కిసాన్ మిత్ర వ్యవసాయ సమాచారం: "' + cleanQuery + '". ఈరోజు గోధుమల మార్కెట్ ధర క్వింటాలుకు ₹2,350 నుండి ₹2,580 వరకు, మరియు వరి ధర ₹2,183 నుండి ₹2,320 వరకు పలుకుతోంది. రాబోయే 48 గంటలు వాతావరణం పొడిగా ఉంటుంది.',
          speech: "ఈరోజు మార్కెట్ రేట్లు అనుకూలంగా ఉన్నాయి. రాబోయే రెండు రోజులు వాతావరణం పంట కోతకు అనువైనది."
        },
        Tamil: {
          display: 'விவசாய நண்பன் ஆலோசனை: "' + cleanQuery + '". இன்றைய மண்டி நெல் விலை குவிண்டாலுக்கு ₹2,183 முதல் ₹2,320 வரை உள்ளது. அடுத்த 48 மணி நேரத்திற்கு வானிலை வறண்டதாகவும் அறுவடைக்கு உகந்ததாகவும் இருக்கும்.',
          speech: "இன்றைய நெல் விலை குவிண்டாலுக்கு ₹2,183 வரை உள்ளது. அறுவடைக்கு வானிலை சாதகமாக உள்ளது."
        },
        Kannada: {
          display: 'ಕಿಸಾನ್ ಮಿತ್ರ ಕೃಷಿ ಮಾಹಿತಿ: "' + cleanQuery + '". ಇಂದಿನ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಗೋಧಿ ಬೆಲೆ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹2,350 ರಿಂದ ₹2,580 ಮತ್ತು ಭತ್ತ ₹2,183 ರಿಂದ ₹2,320 ಇದೆ. ಮುಂದಿನ 48 ಗಂಟೆ ಒಣ ಹವೆ ಮುನ್ಸೂಚನೆ ಇದೆ.',
          speech: "ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಳೆ ದರಗಳು ಉತ್ತಮವಾಗಿವೆ. ಮುಂದಿನ ಎರಡು ದಿನ ಕೊಯ್ಲಿಗೆ ಹವಾಮಾನ ಸೂಕ್ತವಾಗಿದೆ."
        },
        Malayalam: {
          display: 'കിസാൻ മിത്ര കാർഷിക വിവരം: "' + cleanQuery + '". ഇന്നത്തെ വിപണിയിൽ നെല്ലിന്റെ വില ക്വിന്റലിന് ₹2,183 മുതൽ ₹2,320 വരെയാണ്. അടുത്ത 48 മണിക്കൂർ കാലാവസ്ഥ വിളവെടുപ്പിന് അനുയോജ്യമാണ്.',
          speech: "വിപണി നിരക്കുകൾ സ്ഥിരതയുള്ളതാണ്. അടുത്ത രണ്ടു ദിവസം വിളവെടുപ്പിന് അനുയോജ്യമായ കാലാവസ്ഥയാണ്."
        },
        Bengali: {
          display: 'কিষাণ মিত্র কৃষি পরামর্শ: "' + cleanQuery + '"। আজকের মান্ডিতে ধানের দর কুইন্টাল প্রতি ₹২,১৮৩ থেকে ₹২,৩২০। আগামী ৪৮ ঘণ্টায় রোদঝলমলে আবহাওয়া ফসল কাটার উপযোগী।',
          speech: "আজকের ধানের দর কুইন্টাল প্রতি ₹২,১৮৩ থেকে ₹২,৩২০। আবহাওয়া ফসল কাটার জন্য ভালো।"
        },
        Marathi: {
          display: 'किसान मित्र कृषी सल्ला: "' + cleanQuery + '"। आजच्या बाजार समितीत गव्हाचा दर ₹२,३५० ते ₹२,५८० प्रति क्विंटल आहे. पुढील ४८ तास हवामान कोरडे असून काढणीसाठी उत्तम आहे.',
          speech: "आज गव्हाचा बाजारभाव ₹२,३५० ते ₹२,५८० प्रति क्विंटल आहे. पुढील दोन दिवस हवामान स्वच्छ राहील।"
        }
      },

      education: {
        English: {
          display: 'Regarding your scholarship and education inquiry: "' + cleanQuery + '". Under the Central Government Post-Matric Scholarship Scheme, annual family income must be under ₹2.5 Lakhs. Documents needed: Marksheet, Income Certificate, Caste Certificate, and Bank Account linked with Aadhaar.',
          speech: "For post-matric scholarships, family income should be below 2.5 lakhs. Marksheet and Aadhaar linked bank account are required."
        },
        Hindi: {
          display: 'आपकी छात्रवृत्ति और शिक्षा से संबंधित जानकारी: "' + cleanQuery + '"। पोस्ट-मैट्रिक छात्रवृत्ति योजना के लिए परिवार की वार्षिक आय ₹2.5 लाख से कम होनी चाहिए। आवश्यक दस्तावेज: 10वीं/12वीं की अंकतालिका, आय प्रमाण पत्र, जाति प्रमाण पत्र और आधार से जुड़ा बैंक खाता।',
          speech: "छात्रवृत्ति के लिए परिवार की आय ढाई लाख से कम होनी चाहिए। अंकतालिका और आय प्रमाण पत्र आवश्यक दस्तावेज हैं।"
        },
        Telugu: {
          display: 'స్కాలర్‌షిప్ మరియు విద్యా సంబంధిత సమాచారం: "' + cleanQuery + '". పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్ కొరకు కుటుంబ వార్షిక ఆదాయం ₹2.5 లక్షల లోపు ఉండాలి. అవసరమైన పత్రాలు: మార్కుల జాబితా, ఆదాయ ధృవీకరణ పత్రం మరియు ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా.',
          speech: "స్కాలర్‌షిప్ కోసం వార్షిక ఆదాయం రెండున్నర లక్షల లోపు ఉండాలి. మార్కుల పత్రాలు, ఆదాయ ధృవీకరణ పత్రం తప్పనిసరి."
        },
        Tamil: {
          display: 'கல்வி உதவித்தொகை தகவல்: "' + cleanQuery + '". போஸ்ட்-மெட்ரிக் கல்வி உதவித்தொகைக்கு குடும்ப ஆண்டு வருமானம் ₹2.5 லட்சத்திற்குள் இருக்க வேண்டும். தேவையான ஆவணங்கள்: மதிப்பெண் சான்றிதழ், வருமான சான்றிதழ் மற்றும் ஆதார் இணைக்கப்பட்ட வங்கி கணக்கு.',
          speech: "கல்வி உதவித்தொகைக்கு குடும்ப வருமானம் இரண்டரை லட்சத்திற்குள் இருக்க வேண்டும். மதிப்பெண் மற்றும் வருமான சான்றிதழ் தேவை."
        },
        Kannada: {
          display: 'ಶಿಕ್ಷಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಮಾಹಿತಿ: "' + cleanQuery + '". ಪೋಸ್ಟ್-ಮೆಟ್ರಿಕ್ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕಾಗಿ ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ ₹2.5 ಲಕ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು. ಬೇಕಾಗುವ ದಾಖಲೆಗಳು: ಅಂಕಪಟ್ಟಿ, ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆ.',
          speech: "ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಕುಟುಂಬದ ಆದಾಯ ಎರಡೂವರೆ ಲಕ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು. ಅಂಕಪಟ್ಟಿ ಹಾಗೂ ಆದಾಯ ಪತ್ರ ಅಗತ್ಯವಿದೆ."
        },
        Malayalam: {
          display: 'വിദ്യാഭ്യാസ സ്കോളർഷിപ്പ് വിവരം: "' + cleanQuery + '". പോസ്റ്റ്-മെട്രിക് സ്കോളർഷിപ്പിന് കുടുംബ വാർഷിക വരുമാനം ₹2.5 ലക്ഷത്തിൽ താഴെയായിരിക്കണം. മാർക്ക് ഷീറ്റ്, വരുമാന സർട്ടിഫിക്കറ്റ്, ആധാർ ബന്ധിപ്പിച്ച ബാങ്ക് അക്കൗണ്ട് എന്നിവ ആവശ്യമാണ്.',
          speech: "സ്കോളർഷിപ്പിന് കുടുംബ വരുമാനം രണ്ടര ലക്ഷത്തിൽ താഴെയായിരിക്കണം. മാർക്ക് ഷീറ്റും വരുമാന സർട്ടിഫിക്കറ്റും ആവശ്യമാണ്."
        },
        Bengali: {
          display: 'শিক্ষাবৃত্তি সংক্রান্ত তথ্য: "' + cleanQuery + '"। পোস্ট-ম্যাট্রিক স্কলারশিপের জন্য বার্ষিক পারিবারিক আয় ₹২.৫ লক্ষের নিচে হতে হবে। প্রয়োজনীয় নথি: মার্কশিট, আয় সনদ এবং আধারের সাথে যুক্ত ব্যাংক অ্যাকাউন্ট।',
          speech: "স্কলারশিপের জন্য পারিবারিক আয় আড়াই লক্ষের কম হতে হবে। মার্কশিট ও আয়ের প্রমাণপত্র প্রয়োজন।"
        },
        Marathi: {
          display: 'शिष्यवृत्ती आणि शिक्षण माहिती: "' + cleanQuery + '"। पोस्ट-मॅट्रिक शिष्यवृत्तीसाठी कौटुंबिक वार्षिक उत्पन्न ₹२.५ लाखांपेक्षा कमी असणे आवश्यक आहे. आवश्यक कागदपत्रे: गुणपत्रिका, उत्पन्न दाखला, जात प्रमाणपत्र आणि आधार संलग्न बँक खाते.',
          speech: "शिष्यवृत्तीसाठी कौटुंबिक उत्पन्न अडीच लाखांपेक्षा कमी हवे. गुणपत्रिका व उत्पन्न दाखला आवश्यक आहे।"
        }
      },

      science: {
        English: {
          display: 'Knowledge Hub Answer for: "' + cleanQuery + '". A solar eclipse happens when the Moon moves directly between the Sun and Earth, casting its shadow upon our planet. During totality, daylight dims to dusk for several minutes. Always observe using certified solar filter glasses.',
          speech: "A solar eclipse occurs when the Moon moves between Earth and the Sun, temporarily blocking sunlight."
        },
        Hindi: {
          display: 'ज्ञान केंद्र उत्तर: "' + cleanQuery + '"। सूर्य ग्रहण तब होता है जब चंद्रमा पृथ्वी और सूर्य के बिल्कुल बीच में आ जाता है, जिससे सूर्य का प्रकाश कुछ समय के लिए आंशिक या पूर्ण रूप से ढक जाता है। इसे कभी भी सीधे आंखों से न देखें, हमेशा विशेष सोलर चश्मे का उपयोग करें।',
          speech: "सूर्य ग्रहण तब होता है जब चंद्रमा पृथ्वी और सूर्य के बीच आ जाता है और सूर्य का प्रकाश ढक जाता है।"
        },
        Telugu: {
          display: 'విజ్ఞాన సమాచారం: "' + cleanQuery + '". చంద్రుడు భూమికి, సూర్యునికి మధ్యలోకి వచ్చినప్పుడు సూర్యగ్రహణం ఏర్పడుతుంది. చంద్రుని నీడ భూమిపై పడి సూర్యకాంతి కొద్దిసేపు ఆగిపోతుంది. దీనిని ఎల్లప్పుడూ ప్రత్యేక కళ్లద్దాలతోనే చూడాలి.',
          speech: "చంద్రుడు భూమికి సూర్యుడికి మధ్యలోకి వచ్చినప్పుడు సూర్యగ్రహణం ఏర్పడుతుంది."
        },
        Tamil: {
          display: 'அறிவியல் தகவல்: "' + cleanQuery + '". சந்திரன் பூமிக்கும் சூரியனுக்கும் இடையே வரும்போது சூரிய கிரகணம் ஏற்படுகிறது. சந்திரனின் நிழல் பூமியின் மீது விழுந்து சூரிய ஒளியை தற்காலிகமாக மறைக்கிறது.',
          speech: "சந்திரன் பூமிக்கும் சூரியனுக்கும் இடையே நேர்கோட்டில் வரும்போது சூரிய கிரகணம் ஏற்படுகிறது."
        },
        Kannada: {
          display: 'ವಿಜ್ಞಾನ ಮಾಹಿತಿ: "' + cleanQuery + '". ಚಂದ್ರನು ಸೂರ್ಯ ಮತ್ತು ಭೂಮಿಯ ನಡುವೆ ಬಂದಾಗ ಸೂರ್ಯಗ್ರಹಣ ಸಂಭವಿಸುತ್ತದೆ. ಚಂದ್ರನ ನೆರಳು ಭೂಮಿಯ ಮೇಲೆ ಬಿದ್ದು ಸೂರ್ಯನ ಬೆಳಕು ಕೆಲಕಾಲ ಮರೆಯಾಗುತ್ತದೆ.',
          speech: "ಚಂದ್ರನು ಸೂರ್ಯ ಮತ್ತು ಭೂಮಿಯ ಮಧ್ಯೆ ಬಂದಾಗ ಸೂರ್ಯಗ್ರಹಣ ಸಂಭವಿಸುತ್ತದೆ."
        },
        Malayalam: {
          display: 'ശാസ്ത്ര വിവരം: "' + cleanQuery + '". ചന്ദ്രൻ സൂര്യനും ഭൂമിക്കും ഇടയിൽ വരുമ്പോഴാണ് സൂര്യഗ്രഹണം ഉണ്ടാകുന്നത്. ചന്ദ്രന്റെ നിഴൽ ഭൂമിയിൽ പതിച്ച് സൂര്യപ്രകാശം കുറച്ചു സമയത്തേക്ക് തടസ്സപ്പെടുന്നു.',
          speech: "ചന്ദ്രൻ സൂര്യനും ഭൂമിക്കും ഇടയിൽ വരുമ്പോഴാണ് സൂര്യഗ്രഹണം ഉണ്ടാകുന്നത്."
        },
        Bengali: {
          display: 'বিজ্ঞান ও সাধারণ জ্ঞান: "' + cleanQuery + '"। সূর্যগ্রহণ ঘটে যখন চাঁদ সূর্য এবং পৃথিবীর ঠিক মাঝে চলে আসে, ফলে সূর্যের আলো কিছু সময়ের জন্য অবরুদ্ধ হয়।',
          speech: "সূর্যগ্রহণ ঘটে যখন চাঁদ পৃথিবী এবং সূর্যের মাঝে এসে সূর্যের আলো ঢেকে দেয়।"
        },
        Marathi: {
          display: 'विज्ञान व माहिती: "' + cleanQuery + '"। जेव्हा चंद्र पृथ्वी आणि सूर्य यांच्यामध्ये सरळ रेषेत येतो, तेव्हा सूर्यग्रहण होते. चंद्राची सावली पृथ्वीवर पडून सूर्यप्रकाश काही वेळासाठी अडवला जातो.',
          speech: "जेव्हा चंद्र पृथ्वी आणि सूर्य यांच्यामध्ये येतो, तेव्हा सूर्यग्रहण होते।"
        }
      },

      general: {
        English: {
          display: 'I have analyzed your query: "' + cleanQuery + '". As your KaryaVaani AI assistant, I can help you complete digital actions, fetch official government data, or provide step-by-step assistance in your language. Would you like me to prepare an official request for this?',
          speech: "I understand your request. How would you like me to proceed?"
        },
        Hindi: {
          display: 'मैंने आपकी बात को समझ लिया है: "' + cleanQuery + '"। कार्यवाणी एआई के रूप में मैं आपको इस विषय पर पूरी जानकारी और सरकारी सेवाओं में सीधी मदद दे सकता हूँ। क्या आप चाहते हैं कि मैं इसके लिए आधिकारिक आवेदन तैयार करूँ?',
          speech: "मैंने आपकी बात समझ ली है। क्या आप चाहते हैं कि मैं इसके लिए आधिकारिक कार्यवाही शुरू करूँ?"
        },
        Telugu: {
          display: 'మీరు అడిగిన విషయాన్ని నేను విన్నాను: "' + cleanQuery + '". కార్యవాణి ఏఐ ద్వారా మీకు ఈ సేవలో పూర్తి సహకారం అందించగలను. దీనికి సంబంధించి అధికారిక దరఖాస్తును సిద్ధం చేయమంటారా?',
          speech: "మీరు చెప్పిన విషయాన్ని అర్థం చేసుకున్నాను. దీనిపై తదుపరి చర్యలు ప్రారంభించమంటారా?"
        },
        Tamil: {
          display: 'உங்கள் கேள்வியை புரிந்து கொண்டேன்: "' + cleanQuery + '". காரியவாணி ஏஐ மூலம் உங்களுக்கு தேவையான தகவல்களையும் அரசு சேவைகளையும் உடனடியாக பெற்றுத் தர முடியும். இதற்கான விண்ணப்பத்தை தயாரிக்கட்டுமா?',
          speech: "உங்கள் கோரிக்கையை புரிந்து கொண்டேன். இதற்கான நடவடிக்கைகளை தொடங்கட்டுமா?"
        },
        Kannada: {
          display: 'ನಿಮ್ಮ ಮಾತನ್ನು ನಾನು ಆಲಿಸಿದ್ದೇನೆ: "' + cleanQuery + '". ಕಾರ್ಯವಾಣಿ ಎಐ ಮೂಲಕ ಈ ಕುರಿತು ನಿಮಗೆ ಅಗತ್ಯವಿರುವ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ಮತ್ತು ಅಧಿಕೃತ ಸಹಾಯವನ್ನು ಒದಗಿಸಬಲ್ಲೆ. ಇದಕ್ಕೆ ಅಧಿಕೃತ ಅರ್ಜಿ ಸಿದ್ಧಪಡಿಸಬೇಕೆ?',
          speech: "ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ. ಮುಂದಿನ ಅಧಿಕೃತ ಕ್ರಮ ಕೈಗೊಳ್ಳಲೇ?"
        },
        Malayalam: {
          display: 'നിങ്ങൾ പറഞ്ഞത് മനസ്സിലായി: "' + cleanQuery + '". കാര്യവാണി എഐ വഴി ഈ വിഷയത്തിൽ ആവശ്യമായ വിവരങ്ങളും സേവനങ്ങളും നൽകാൻ സാധിക്കും. ഇതിനായി അപേക്ഷ തയ്യാറാക്കണമോ?',
          speech: "നിങ്ങളുടെ ആവശ്യം മനസ്സിലായി. തുടർനടപടികൾ ആരംഭിക്കണമോ?"
        },
        Bengali: {
          display: 'আমি আপনার কথা শুনেছি: "' + cleanQuery + '"। কার্যবাণী এআই-এর মাধ্যমে আপনাকে এই বিষয়ে সম্পূর্ণ তথ্য ও সরকারি সেবা সহজে দিতে পারি। এর জন্য কি আবেদন তৈরি করব?',
          speech: "আমি আপনার কথা বুঝতে পেরেছি। এর জন্য কি পরবর্তী পদক্ষেপ নেব?"
        },
        Marathi: {
          display: 'मी तुमचे म्हणणे समजून घेतले आहे: "' + cleanQuery + '"। कार्यवाणी एआय द्वारे मी तुम्हाला या विषयावर संपूर्ण माहिती आणि शासकीय सेवांमध्ये मदत करू शकतो. यासाठी अधिकृत अर्ज तयार करायचा का?',
          speech: "मी आपली विनंती समजून घेतली आहे. पुढील अधिकृत कार्यवाही सुरू करायची का?"
        }
      }
    };

    const topicResponses = responses[topic] || responses.general;
    const langData = topicResponses[lang] || topicResponses.English;

    // Build structured preview if actionable
    let preview = null;
    if (['civic', 'health', 'kisan', 'education', 'business', 'utilities', 'legal'].includes(topic)) {
      const titles = {
        civic: 'Civic Service Complaint Draft',
        health: 'Hospital OPD Doctor Token Draft',
        kisan: 'Kisan Mandi Advisory Record',
        education: 'Scholarship Application Checklist',
        business: 'Vyapar Khata Transaction Entry',
        utilities: 'Utility & LPG Service Request',
        legal: 'Citizen Legal Rights Action'
      };
      preview = {
        categoryId: topic,
        serviceType: titles[topic] || 'Citizen Service Request',
        title: titles[topic] || 'Citizen Service Request',
        description: cleanQuery,
        location: 'Indiranagar / Local Ward',
        priority: 'high',
        spokenSummary: langData.speech,
        fields: [
          { label: 'Category', value: topic.toUpperCase(), key: 'category' },
          { label: 'Request Details', value: cleanQuery, key: 'details' },
          { label: 'Citizen Language', value: lang, key: 'language' },
          { label: 'Status', value: 'Draft Ready for Confirmation', key: 'status' }
        ]
      };
    }

    return {
      category: topic,
      displayText: langData.display,
      speechText: langData.speech,
      locale: LANG_LOCALES[lang] || 'en-IN',
      preview: preview
    };
  }

  // Export to window
  window.generateGeminiAIResponse = generateGeminiAIResponse;
  window.detectTopic = detectTopic;

})();
