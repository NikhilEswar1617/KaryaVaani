// scripts/add-auth-translations.js
const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'translations.js');
let code = fs.readFileSync(filePath, 'utf8');

const newTranslations = {
  English: {
    strings: {
      'welcome-signin-btn': '<span>Sign In / Register</span>',
      'screen-12-title': 'Account & Login',
      'screen-12-sub': 'Sign in to access your requests and voice profile',
      'auth-tab-signin': 'Sign In',
      'auth-tab-signup': 'Create Account',
      'auth-google-btn': 'Continue with Google',
      'auth-or-divider': 'or with mobile / email',
      'auth-login-submit-btn': 'Sign In to KaryaVaani',
      'auth-signup-submit-btn': 'Create Free Account',
      'auth-demo-heading': 'Quick Switch Demo Profiles',
      'auth-guest-link': 'Skip and continue as Guest',
      'profile-switch-btn': 'Sign In / Switch User ›'
    },
    placeholders: {
      'auth-login-identifier': 'Mobile number or email',
      'auth-login-password': 'Password',
      'auth-signup-name': 'Full Name',
      'auth-signup-phone': 'Mobile Number',
      'auth-signup-email': 'Email Address',
      'auth-signup-city': 'City / Town',
      'auth-signup-password': 'Password (min. 6 characters)'
    }
  },
  Hindi: {
    strings: {
      'welcome-signin-btn': '<span>प्रवेश / नया खाता</span>',
      'screen-12-title': 'खाता व प्रवेश',
      'screen-12-sub': 'अपने आवेदन और आवाज प्रोफ़ाइल के लिए प्रवेश करें',
      'auth-tab-signin': 'प्रवेश करें',
      'auth-tab-signup': 'नया खाता बनाएं',
      'auth-google-btn': 'गूगल से आगे बढ़ें',
      'auth-or-divider': 'अथवा मोबाइल / ईमेल से',
      'auth-login-submit-btn': 'कार्यवाणी में प्रवेश करें',
      'auth-signup-submit-btn': 'निशुल्क खाता बनाएं',
      'auth-demo-heading': 'त्वरित डेमो प्रोफाइल',
      'auth-guest-link': 'छोड़ें और अतिथि के रूप में जारी रखें',
      'profile-switch-btn': 'प्रवेश / उपयोगकर्ता बदलें ›'
    },
    placeholders: {
      'auth-login-identifier': 'मोबाइल नंबर या ईमेल',
      'auth-login-password': 'पासवर्ड',
      'auth-signup-name': 'पूरा नाम',
      'auth-signup-phone': 'मोबाइल नंबर',
      'auth-signup-email': 'ईमेल पता',
      'auth-signup-city': 'शहर / कस्बा',
      'auth-signup-password': 'पासवर्ड'
    }
  },
  Telugu: {
    strings: {
      'welcome-signin-btn': '<span>ప్రవేశించండి / నమోదు</span>',
      'screen-12-title': 'ఖాతా మరియు లాగిన్',
      'screen-12-sub': 'మీ అభ్యర్థనలు మరియు వాయిస్ ప్రొఫైల్ కోసం ప్రవేశించండి',
      'auth-tab-signin': 'లాగిన్',
      'auth-tab-signup': 'ఖాతా సృష్టించండి',
      'auth-google-btn': 'గూగుల్ తో కొనసాగించండి',
      'auth-or-divider': 'లేదా మొబైల్ / ఈమెయిల్ ద్వారా',
      'auth-login-submit-btn': 'కార్యవాణిలో ప్రవేశించండి',
      'auth-signup-submit-btn': 'ఉచిత ఖాతాను సృష్టించండి',
      'auth-demo-heading': 'డెమో ప్రొఫైల్స్',
      'auth-guest-link': 'అతిథిగా కొనసాగించండి',
      'profile-switch-btn': 'లాగిన్ / వినియోగదారుని మార్చండి ›'
    },
    placeholders: {
      'auth-login-identifier': 'మొబైల్ నంబర్ లేదా ఈమెయిల్',
      'auth-login-password': 'పాస్వర్డ్',
      'auth-signup-name': 'పూర్తి పేరు',
      'auth-signup-phone': 'మొబైల్ నంబర్',
      'auth-signup-email': 'ఈమెయిల్ చిరునామా',
      'auth-signup-city': 'నగరం',
      'auth-signup-password': 'పాస్వర్డ్'
    }
  },
  Tamil: {
    strings: {
      'welcome-signin-btn': '<span>உள்நுழைய / பதிவு</span>',
      'screen-12-title': 'கணக்கு மற்றும் உள்நுழைவு',
      'screen-12-sub': 'உங்கள் கோரிக்கைகள் மற்றும் குரல் சுயவிவரத்தை அணுக உள்நுழைக',
      'auth-tab-signin': 'உள்நுழைக',
      'auth-tab-signup': 'புதிய கணக்கு',
      'auth-google-btn': 'கூகிள் மூலம் தொடரவும்',
      'auth-or-divider': 'அல்லது கைபேசி / மின்னஞ்சல் மூலம்',
      'auth-login-submit-btn': 'காரியவாணியில் உள்நுழைக',
      'auth-signup-submit-btn': 'இலவச கணக்கை உருவாக்கவும்',
      'auth-demo-heading': 'டெமோ சுயவிவரங்கள்',
      'auth-guest-link': 'விருந்தினராக தொடரவும்',
      'profile-switch-btn': 'உள்நுழைக / பயனரை மாற்றவும் ›'
    },
    placeholders: {
      'auth-login-identifier': 'கைபேசி எண் அல்லது மின்னஞ்சல்',
      'auth-login-password': 'கடவுச்சொல்',
      'auth-signup-name': 'முழு பெயர்',
      'auth-signup-phone': 'கைபேசி எண்',
      'auth-signup-email': 'மின்னஞ்சல் முகவரி',
      'auth-signup-city': 'நகரம்',
      'auth-signup-password': 'கடவுச்சொல்'
    }
  },
  Kannada: {
    strings: {
      'welcome-signin-btn': '<span>ಪ್ರವೇಶಿಸಿ / ನೋಂದಾಯಿಸಿ</span>',
      'screen-12-title': 'ಖಾತೆ ಮತ್ತು ಲಾಗಿನ್',
      'screen-12-sub': 'ನಿಮ್ಮ ವಿನಂತಿಗಳು ಮತ್ತು ಧ್ವನಿ ಪ್ರೊಫೈಲ್ ಪ್ರವೇಶಿಸಲು ಲಾಗಿನ್ ಆಗಿ',
      'auth-tab-signin': 'ಲಾಗಿನ್',
      'auth-tab-signup': 'ಖಾತೆ ರಚಿಸಿ',
      'auth-google-btn': 'ಗೂಗಲ್ ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ',
      'auth-or-divider': 'ಅಥವಾ ಮೊಬೈಲ್ / ಇಮೇಲ್ ಮೂಲಕ',
      'auth-login-submit-btn': 'ಕಾರ್ಯವಾಣಿಯಲ್ಲಿ ಲಾಗಿನ್ ಆಗಿ',
      'auth-signup-submit-btn': 'ಉಚಿತ ಖಾತೆ ರಚಿಸಿ',
      'auth-demo-heading': 'ಡೆಮೊ ಪ್ರೊಫೈಲ್‌ಗಳು',
      'auth-guest-link': 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ',
      'profile-switch-btn': 'ಲಾಗಿನ್ / ಬಳಕೆದಾರರನ್ನು ಬದಲಾಯಿಸಿ ›'
    },
    placeholders: {
      'auth-login-identifier': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್',
      'auth-login-password': 'ಪಾಸ್‌ವರ್ಡ್',
      'auth-signup-name': 'ಪೂರ್ಣ ಹೆಸರು',
      'auth-signup-phone': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      'auth-signup-email': 'ಇಮೇಲ್ ವಿಳಾಸ',
      'auth-signup-city': 'ನಗರ',
      'auth-signup-password': 'ಪಾಸ್‌ವರ್ಡ್'
    }
  },
  Malayalam: {
    strings: {
      'welcome-signin-btn': '<span>ലോഗിൻ / രജിസ്റ്റർ</span>',
      'screen-12-title': 'അക്കൗണ്ടും ലോഗിനും',
      'screen-12-sub': 'നിങ്ങളുടെ അപേക്ഷകളും ശബ്ദ പ്രൊഫൈലും കാണാൻ ലോഗിൻ ചെയ്യുക',
      'auth-tab-signin': 'ലോഗിൻ',
      'auth-tab-signup': 'അക്കൗണ്ട് ഉണ്ടാക്കുക',
      'auth-google-btn': 'ഗൂഗിൾ വഴി തുടരുക',
      'auth-or-divider': 'അല്ലെങ്കിൽ മൊബൈൽ / ഇമെയിൽ വഴി',
      'auth-login-submit-btn': 'കാര്യവാണിയിൽ പ്രവേശിക്കുക',
      'auth-signup-submit-btn': 'സൗജന്യ അക്കൗണ്ട് ഉണ്ടാക്കുക',
      'auth-demo-heading': 'ഡെമോ പ്രൊഫൈലുകൾ',
      'auth-guest-link': 'അതിഥിയായി തുടരുക',
      'profile-switch-btn': 'ലോഗിൻ / ഉപയോക്താവിനെ മാറ്റുക ›'
    },
    placeholders: {
      'auth-login-identifier': 'മൊബൈൽ നമ്പർ അല്ലെങ്കിൽ ഇമെയിൽ',
      'auth-login-password': 'പാസ്‌വേഡ്',
      'auth-signup-name': 'പൂർണ്ണ നാമം',
      'auth-signup-phone': 'മൊബൈൽ നമ്പർ',
      'auth-signup-email': 'ഇമെയിൽ വിലാസം',
      'auth-signup-city': 'നഗരം',
      'auth-signup-password': 'പാസ്‌വേഡ്'
    }
  },
  Bengali: {
    strings: {
      'welcome-signin-btn': '<span>সাইন ইন / নিবন্ধন</span>',
      'screen-12-title': 'অ্যাকাউন্ট ও লগইন',
      'screen-12-sub': 'আপনার অনুরোধ এবং ভয়েস প্রোফাইল অ্যাক্সেস করতে সাইন ইন করুন',
      'auth-tab-signin': 'সাইন ইন',
      'auth-tab-signup': 'নতুন অ্যাকাউন্ট',
      'auth-google-btn': 'গুগল দিয়ে এগিয়ে যান',
      'auth-or-divider': 'অথবা মোবাইল / ইমেলের মাধ্যমে',
      'auth-login-submit-btn': 'কার্যবাণীতে সাইন ইন করুন',
      'auth-signup-submit-btn': 'বিনামূল্যে অ্যাকাউন্ট তৈরি করুন',
      'auth-demo-heading': 'ডেমো প্রোফাইল',
      'auth-guest-link': 'অতিথি হিসেবে এগিয়ে যান',
      'profile-switch-btn': 'সাইন ইন / ব্যবহারকারী পরিবর্তন করুন ›'
    },
    placeholders: {
      'auth-login-identifier': 'মোবাইল নম্বর বা ইমেল',
      'auth-login-password': 'পাসওয়ার্ড',
      'auth-signup-name': 'সম্পূর্ণ নাম',
      'auth-signup-phone': 'মোবাইল নম্বর',
      'auth-signup-email': 'ইমেল ঠিকানা',
      'auth-signup-city': 'শহর',
      'auth-signup-password': 'পাসওয়ার্ড'
    }
  },
  Marathi: {
    strings: {
      'welcome-signin-btn': '<span>प्रवेश / नवीन खाते</span>',
      'screen-12-title': 'खाते आणि प्रवेश',
      'screen-12-sub': 'तुमचे अर्ज आणि व्हॉइस प्रोफाइल पाहण्यासाठी प्रवेश करा',
      'auth-tab-signin': 'प्रवेश करा',
      'auth-tab-signup': 'नवीन खाते बनवा',
      'auth-google-btn': 'गुगलने पुढे जा',
      'auth-or-divider': 'किंवा मोबाइल / ईमेल द्वारे',
      'auth-login-submit-btn': 'कार्यवाणीमध्ये प्रवेश करा',
      'auth-signup-submit-btn': 'मोफत खाते तयार करा',
      'auth-demo-heading': 'डेमो प्रोफाइल',
      'auth-guest-link': 'अतिथी म्हणून सुरू ठेवा',
      'profile-switch-btn': 'प्रवेश / वापरकर्ता बदला ›'
    },
    placeholders: {
      'auth-login-identifier': 'मोबाइल नंबर किंवा ईमेल',
      'auth-login-password': 'पासवर्ड',
      'auth-signup-name': 'पूर्ण नाव',
      'auth-signup-phone': 'मोबाइल नंबर',
      'auth-signup-email': 'ईमेल पत्ता',
      'auth-signup-city': 'शहर',
      'auth-signup-password': 'पासवर्ड'
    }
  }
};

for (const lang of Object.keys(newTranslations)) {
  const langData = newTranslations[lang];
  const langHeader = `${lang}: {`;
  const headerIdx = code.indexOf(langHeader);
  if (headerIdx === -1) {
    console.error('Language not found:', lang);
    continue;
  }

  // Find 'bnav-label-profile': '...' within this language block
  const searchStr = "'bnav-label-profile':";
  const searchIdx = code.indexOf(searchStr, headerIdx);
  if (searchIdx === -1) {
    console.error('bnav-label-profile not found for', lang);
    continue;
  }

  // Find end of that line
  const endOfLine = code.indexOf('\n', searchIdx);
  const lineContent = code.slice(searchIdx, endOfLine);
  
  // Make sure existing line has a comma
  const fixedLine = lineContent.trim().endsWith(',') ? lineContent : lineContent + ',';

  const insertStringLines = Object.entries(langData.strings)
    .map(([k, v]) => `        '${k}': '${v}',`)
    .join('\n');

  code = code.slice(0, searchIdx) + fixedLine + '\n' + insertStringLines + code.slice(endOfLine);

  // Also add placeholders
  const placeholderSearch = "placeholders: {";
  const pIdx = code.indexOf(placeholderSearch, headerIdx);
  if (pIdx !== -1) {
    const pEndOfLine = code.indexOf('\n', pIdx);
    const insertPlaceholderLines = Object.entries(langData.placeholders)
      .map(([k, v]) => `        '${k}': '${v}',`)
      .join('\n');
    code = code.slice(0, pEndOfLine + 1) + insertPlaceholderLines + '\n' + code.slice(pEndOfLine + 1);
  }
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('✅ Added auth translations to all 8 languages in translations.js with valid commas.');
