// src/config/constants.js
// Universal domain constants, languages, priorities, and system enums

module.exports = {
  LANGUAGES: [
    { code: 'en', name: 'English', nativeName: 'English', voiceCode: 'en-IN' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', voiceCode: 'hi-IN' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', voiceCode: 'te-IN' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', voiceCode: 'ta-IN' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', voiceCode: 'kn-IN' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', voiceCode: 'ml-IN' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', voiceCode: 'bn-IN' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी', voiceCode: 'mr-IN' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', voiceCode: 'gu-IN' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', voiceCode: 'pa-IN' },
    { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', voiceCode: 'or-IN' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو', voiceCode: 'ur-IN' }
  ],

  CATEGORIES: [
    {
      id: 'civic',
      slug: 'civic',
      name_en: 'Civic & Govt Schemes',
      name_indic: 'नागरिक व सरकारी योजना',
      icon: '🏛️',
      badge: 'Govt',
      description: 'Potholes, Ration, Aadhaar, Voter ID, streetlights, drainage, garbage, water supply.',
      coreModule: 'civic'
    },
    {
      id: 'health',
      slug: 'health',
      name_en: 'Healthcare & OPD',
      name_indic: 'स्वास्थ्य व अस्पताल',
      icon: '🏥',
      badge: 'Health',
      description: 'Hospital OPD tokens, Ayushman Bharat ABHA card, medicine reminders, general health info.',
      coreModule: 'healthcare'
    },
    {
      id: 'kisan',
      slug: 'kisan',
      name_en: 'Mandi & Farming',
      name_indic: 'कृषि व मंडी भाव (किसान)',
      icon: '🌾',
      badge: 'Kisan',
      description: 'Live APMC crop mandi rates, rain forecasts, pest advisory, PM-Kisan installments.',
      coreModule: 'everyday'
    },
    {
      id: 'education',
      slug: 'education',
      name_en: 'Education & Exams',
      name_indic: 'शिक्षा व छात्रवृत्ति',
      icon: '🎓',
      badge: 'Study',
      description: 'Scholarships, college admissions, competitive exam alerts, AI homework guidance.',
      coreModule: 'education'
    },
    {
      id: 'business',
      slug: 'business',
      name_en: 'Business & Khata',
      name_indic: 'दुकान व व्यापार खाता',
      icon: '📊',
      badge: 'Vyapar',
      description: 'Voice sales ledger, customer credit udhar reminders, inventory updates, GST invoices.',
      coreModule: 'business'
    },
    {
      id: 'legal',
      slug: 'legal',
      name_en: 'Legal & Rights',
      name_indic: 'कानूनी अधिकार व न्याय',
      icon: '⚖️',
      badge: 'Nyaya',
      description: 'Free legal aid (NALSA), FIR guidelines, consumer disputes, tenant rights.',
      coreModule: 'civic'
    },
    {
      id: 'jobs',
      slug: 'jobs',
      name_en: 'Jobs & Skilling',
      name_indic: 'रोजगार व नौकरी',
      icon: '💼',
      badge: 'Rozgar',
      description: 'Local verified jobs, delivery/driver gigs, PMKVY skill training, voice resume.',
      coreModule: 'everyday'
    },
    {
      id: 'money',
      slug: 'money',
      name_en: 'Banking & Money',
      name_indic: 'बैंकिंग व आर्थिक सेवा',
      icon: '💰',
      badge: 'Banking',
      description: 'Bank balance inquiry, safe UPI guidance, Jan Dhan accounts, gold loans, insurance.',
      coreModule: 'everyday'
    },
    {
      id: 'transit',
      slug: 'transit',
      name_en: 'Train & Bus Transit',
      name_indic: 'सफ़र, ट्रेन व बस',
      icon: '🚌',
      badge: 'Travel',
      description: 'Live train status, PNR confirmation, bus timetables, metro recharge.',
      coreModule: 'everyday'
    },
    {
      id: 'utilities',
      slug: 'utilities',
      name_en: 'Bills & Gas Cylinder',
      name_indic: 'बिजली बिल व गैस सिलेंडर',
      icon: '⚡',
      badge: 'Utility',
      description: 'Electricity & water bill payments, LPG cylinder refill booking, power outage reports.',
      coreModule: 'everyday'
    },
    {
      id: 'knowledge',
      slug: 'knowledge',
      name_en: 'Universal Knowledge Q&A',
      name_indic: 'जिज्ञासा (विश्व ज्ञान)',
      icon: '🧠',
      badge: 'AI Q&A',
      description: 'Instant spoken verified answers to any question across science, history, daily life.',
      coreModule: 'everyday'
    },
    {
      id: 'emergency',
      slug: 'emergency',
      name_en: '24/7 Emergency Hub',
      name_indic: 'आपातकालीन सुरक्षा',
      icon: '🚨',
      badge: '24/7',
      description: 'Instant one-tap national emergency helplines: 112, 1091, 1930, 108, 1098.',
      coreModule: 'civic'
    }
  ],

  REQUEST_STATUSES: {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    ACKNOWLEDGED: 'acknowledged',
    IN_PROGRESS: 'in_progress',
    RESOLVED: 'resolved',
    REJECTED: 'rejected'
  },

  PRIORITY_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    EMERGENCY: 'emergency'
  }
};
