// mobile/src/screens/ProfileScreen.tsx
// KaryaVaani Mobile — Profile & Accessibility Settings for All Citizens

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Switch
} from 'react-native';
import * as Speech from 'expo-speech';

interface ProfileProps {
  onLanguageChange?: (lang: string) => void;
  onSwitchUser?: () => void;
  preferredLanguage?: string;
  userName?: string;
}

export const ProfileScreen: React.FC<ProfileProps> = ({ onLanguageChange, onSwitchUser, preferredLanguage = 'English', userName = 'Alex Kumar' }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(preferredLanguage);
  const [alwaysReadAloud, setAlwaysReadAloud] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const isHindi = selectedLanguage === 'Hindi';

  const languages = [
    { name: 'English', eng: 'English', code: 'en' },
    { name: 'हिंदी', eng: 'Hindi', code: 'hi' },
    { name: 'తెలుగు', eng: 'Telugu', code: 'te' },
    { name: 'தமிழ்', eng: 'Tamil', code: 'ta' },
    { name: 'ಕನ್ನಡ', eng: 'Kannada', code: 'kn' },
    { name: 'മലയാളം', eng: 'Malayalam', code: 'ml' },
    { name: 'বাংলা', eng: 'Bengali', code: 'bn' },
    { name: 'मराठी', eng: 'Marathi', code: 'mr' },
  ];

  const handleSelectLanguage = (lang: string) => {
    setSelectedLanguage(lang);
    if (onLanguageChange) onLanguageChange(lang);
    Speech.stop();
    const prompt = lang === 'Hindi' ? `भाषा बदलकर हिंदी कर दी गई है।` : `Language changed to ${lang}.`;
    Speech.speak(prompt, { language: lang === 'Hindi' ? 'hi-IN' : 'en-IN' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{isHindi ? 'प्रोफ़ाइल व सेटिंग्स' : 'Profile & Settings'}</Text>
          <Text style={styles.subtitle}>{isHindi ? 'सुलभता सेटिंग्स' : 'Accessibility Options'}</Text>
        </View>
      </View>

      {/* User Card with Normal Profile Symbol */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.userMeta}>+91 98765 00000 • Bengaluru</Text>
          <Text style={styles.userRole}>{isHindi ? 'सत्यापित नागरिक आईडी' : 'Verified Citizen ID'}</Text>
        </View>
      </View>

      {/* Dedicated Account Details Card (No Requests or Actions) */}
      <Text style={styles.sectionHeading}>{isHindi ? 'खाता विवरण' : 'Account Details'}</Text>
      <View style={styles.accountCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{isHindi ? 'पूरा नाम' : 'Full Name'}</Text>
          <Text style={styles.detailValue}>{userName}</Text>
        </View>
        <View style={[styles.detailRow, styles.detailRowBorder]}>
          <Text style={styles.detailLabel}>{isHindi ? 'संपर्क नंबर' : 'Contact Number'}</Text>
          <Text style={styles.detailValue}>+91 98765 00000</Text>
        </View>
        <View style={[styles.detailRow, styles.detailRowBorder]}>
          <Text style={styles.detailLabel}>{isHindi ? 'ईमेल' : 'Email Address'}</Text>
          <Text style={styles.detailValue}>user@karyavaani.in</Text>
        </View>
        <View style={[styles.detailRow, styles.detailRowBorder]}>
          <Text style={styles.detailLabel}>{isHindi ? 'शहर / जिला' : 'City / District'}</Text>
          <Text style={styles.detailValue}>Bengaluru, Karnataka</Text>
        </View>
        <View style={[styles.detailRow, styles.detailRowBorder]}>
          <Text style={styles.detailLabel}>{isHindi ? 'सुरक्षा' : 'Security'}</Text>
          <Text style={[styles.detailValue, { color: '#059669', fontWeight: 'bold' }]}>
            🔒 {isHindi ? 'सुरक्षित खाता' : 'Password / Google Secured'}
          </Text>
        </View>
      </View>

      {/* Language Selection Grid */}
      <Text style={styles.sectionHeading}>{isHindi ? 'भाषा चुनें' : 'Select Language'}</Text>
      <View style={styles.langGrid}>
        {languages.map((l) => {
          const isSelected = selectedLanguage === l.eng;
          return (
            <TouchableOpacity
              key={l.code}
              style={[styles.langCard, isSelected && styles.langCardSelected]}
              onPress={() => handleSelectLanguage(l.eng)}
            >
              <Text style={[styles.langNative, isSelected && styles.langTextSelected]}>{l.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Account Session Management (Strictly Vertical As Required) */}
      <Text style={styles.sectionHeading}>{isHindi ? 'सत्र प्रबंधन' : 'Account Session'}</Text>
      <View style={{ gap: 12, marginTop: 4 }}>
        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => {
            if (onSwitchUser) onSwitchUser();
          }}
        >
          <Text style={styles.switchText}>{isHindi ? 'प्रवेश / उपयोगकर्ता बदलें ›' : 'Sign In / Switch User ›'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signOutButton}
          onPress={() => {
            Speech.stop();
            const signoutMsg = isHindi ? 'सत्र समाप्त हो गया।' : 'Session ended.';
            Speech.speak(signoutMsg);
            if (onSwitchUser) onSwitchUser();
          }}
        >
          <Text style={styles.signOutText}>{isHindi ? 'सत्र समाप्त करें ›' : 'Sign Out ›'}</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5FF',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#3B0764',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6D28D9',
    marginTop: 2,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F5F3FF',
    borderWidth: 2,
    borderColor: '#C4B5FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
  },
  userMeta: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  userRole: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    marginTop: 2,
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  langCard: {
    width: '23%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  langCardSelected: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  langNative: {
    fontSize: 12,
    fontWeight: '800',
    color: '#374151',
  },
  langTextSelected: {
    color: '#FFFFFF',
  },
  settingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginTop: 10,
    paddingTop: 12,
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
  },
  settingDesc: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  switchButton: {
    backgroundColor: '#F5F3FF',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  switchText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6D28D9',
  },
  signOutButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  signOutText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#DC2626',
  },
});
