// mobile/src/screens/HomeScreen.tsx
// KaryaVaani Mobile — Universal Dashboard & Daily Activities

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform
} from 'react-native';
import * as Speech from 'expo-speech';
import { api, ServiceCategory } from '../services/api';

interface HomeScreenProps {
  onNavigate: (screenName: string, params?: any) => void;
  preferredLanguage?: string;
  userName?: string;
  onOpenDrawer?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, preferredLanguage = 'English', userName = 'Citizen', onOpenDrawer }) => {
  const isHindi = preferredLanguage === 'Hindi';

  const [categories, setCategories] = useState<ServiceCategory[]>([
    { id: '1', slug: 'civic', name: isHindi ? 'नागरिक व योजनाएं' : 'Civic & Schemes', name_hi: 'नागरिक व योजनाएं', icon: '🏛️', badge: isHindi ? 'योजनाएं' : 'Govt', description: isHindi ? 'सड़क, राशन, आधार, वोटर कार्ड' : 'Potholes, Ration, Aadhaar, Voter ID' },
    { id: '2', slug: 'kisan', name: isHindi ? 'मंडी व कृषि' : 'Mandi & Farming', name_hi: 'मंडी व कृषि', icon: '🌾', badge: isHindi ? 'कृषि' : 'Farming', description: isHindi ? 'फसल भाव, मौसम, पीएम किसान' : 'Live crop rates, weather & PM Kisan' },
    { id: '3', slug: 'health', name: isHindi ? 'स्वास्थ्य व ओपीडी' : 'Healthcare & OPD', name_hi: 'स्वास्थ्य व ओपीडी', icon: '🏥', badge: isHindi ? 'स्वास्थ्य' : 'Health', description: isHindi ? 'डॉक्टर टोकन, आयुष्मान कार्ड, दवाएं' : 'Doctor token, Ayushman card, medicines' },
    { id: '4', slug: 'education', name: isHindi ? 'शिक्षा व छात्रवृत्ति' : 'Education & Exams', name_hi: 'शिक्षा व छात्रवृत्ति', icon: '🎓', badge: isHindi ? 'शिक्षा' : 'Study', description: isHindi ? 'छात्रवृत्ति, कॉलेज फॉर्म व ट्यूटर' : 'Scholarships, college forms & AI tutor' },
    { id: '5', slug: 'business', name: isHindi ? 'व्यापार व खाता' : 'Business & Ledger', name_hi: 'व्यापार व खाता', icon: '📊', badge: isHindi ? 'व्यापार' : 'Business', description: isHindi ? 'बिक्री खाता, ऋण व जीएसटी' : 'Sales ledger, loans & GST filing' },
    { id: '6', slug: 'legal', name: isHindi ? 'कानून व न्याय' : 'Legal & Rights', name_hi: 'कानून व न्याय', icon: '⚖️', badge: isHindi ? 'कानून' : 'Legal', description: isHindi ? 'एफआईआर मार्गदर्शन, उपभोक्ता अदालत' : 'FIR guidance, tenant law, consumer court' },
    { id: '7', slug: 'jobs', name: isHindi ? 'रोजगार व काम' : 'Jobs & Skilling', name_hi: 'रोजगार व काम', icon: '💼', badge: isHindi ? 'रोजगार' : 'Jobs', description: isHindi ? 'डिलीवरी, ड्राइवर, तकनीशियन काम' : 'Verified delivery, driver, technician roles' },
    { id: '8', slug: 'money', name: isHindi ? 'बैंकिंग व सब्सिडी' : 'Banking & Subsidy', name_hi: 'बैंकिंग व सब्सिडी', icon: '💰', badge: isHindi ? 'बैंकिंग' : 'Money', description: isHindi ? 'जन धन, डीबीटी स्थिति, यूपीआई' : 'Jan Dhan, DBT status, offline UPI' },
    { id: '9', slug: 'transit', name: isHindi ? 'रेल व सफर' : 'Train & Transit', name_hi: 'रेल व सफर', icon: '🚌', badge: isHindi ? 'सफर' : 'Transit', description: isHindi ? 'लाइव ट्रेन स्थिति, बस टिकट' : 'Live train status, bus booking' },
    { id: '10', slug: 'utilities', name: isHindi ? 'बिजली व गैस' : 'Bills & Utilities', name_hi: 'बिजली व गैस', icon: '⚡', badge: isHindi ? 'बिल' : 'Bills', description: isHindi ? 'रसोई गैस सिलेंडर, बिजली बिल' : 'LPG gas cylinder booking, electricity bill' },
    { id: '11', slug: 'knowledge', name: isHindi ? 'ज्ञान भंडार' : 'Universal Knowledge', name_hi: 'ज्ञान भंडार', icon: '🧠', badge: isHindi ? 'ज्ञान' : 'Q&A', description: isHindi ? 'हर सवाल का सही बोलता उत्तर' : 'Ask any question under the sun' },
    { id: '12', slug: 'general', name: isHindi ? 'सामान्य सहायता' : 'General Help', name_hi: 'सामान्य सहायता', icon: '✨', badge: isHindi ? 'सहायता' : 'General', description: isHindi ? 'अपनी भाषा में बोलकर सहायता पाएं' : 'Speak in your language for custom assistance' },
  ]);

  const [activities, setActivities] = useState([
    { id: '1', title: isHindi ? 'गेहूं मंडी भाव देखें' : 'Check Wheat Mandi Rate', time: '09:00 AM', completed: false, icon: '🌾' },
    { id: '2', title: isHindi ? 'स्ट्रीटलाइट शिकायत स्थिति' : 'Track Streetlight Complaint', time: '11:30 AM', completed: true, icon: '⚡' },
    { id: '3', title: isHindi ? 'रसोई गैस सिलेंडर बुक करें' : 'Book LPG Cylinder', time: '02:00 PM', completed: false, icon: '🔥' },
    { id: '4', title: isHindi ? 'आयुष्मान अस्पताल सूची देखें' : 'Ayushman Hospital List', time: '05:00 PM', completed: false, icon: '🏥' },
  ]);

  const speakAloud = (text: string) => {
    Speech.stop();
    Speech.speak(text, { language: isHindi ? 'hi-IN' : 'en-IN', rate: 0.95 });
  };

  const toggleActivity = (id: string) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, completed: !a.completed } : a));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* Top Bar with Menu Hamburger (left), Greeting & Dynamic Username, and Profile Symbol (top right corner) */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => onOpenDrawer && onOpenDrawer()}
            accessibilityLabel="Open Navigation Menu"
          >
            <Text style={styles.menuIconText}>☰</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerGreeting}>{isHindi ? `नमस्ते, ${userName}!` : `Hello, ${userName}!`}</Text>
            <Text style={styles.headerSub}>{isHindi ? 'बोलें और कोई भी काम पूरा करें' : 'Speak and get everything done'}</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => speakAloud(isHindi ? 'यहाँ 12 मुख्य सेवाएं उपलब्ध हैं।' : 'Here are 12 universal public services. Tap any service or speak.')}
            style={styles.speakerPill}
          >
            <Text style={styles.speakerPillText}>🔊</Text>
          </TouchableOpacity>
          {/* Normal Profile Symbol at Top Right Corner */}
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => onNavigate('Profile')}
            accessibilityLabel="Account Details"
          >
            <Text style={styles.profileButtonText}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search / Action Bar */}
      <TouchableOpacity
        style={styles.promptBar}
        onPress={() => onNavigate('Knowledge')}
        activeOpacity={0.85}
      >
        <View style={styles.promptBarLeft}>
          <Text style={styles.promptMicIcon}>🔍</Text>
          <View style={styles.promptTextCol}>
            <Text style={styles.promptTitle}>{isHindi ? 'खोजें या पूछें' : 'Search or Ask Anything'}</Text>
          </View>
        </View>
        <Text style={styles.promptArrow}>›</Text>
      </TouchableOpacity>

      {/* Universal 12 Domains (2 Columns) */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{isHindi ? '🏛️ मुख्य सेवाएं' : '🏛️ Universal Services'}</Text>
        <Text style={styles.sectionBadge}>{isHindi ? '12 सेवाएं' : '12 Domains'}</Text>
      </View>

      <View style={styles.domainGrid}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={styles.domainCard}
            onPress={() => onNavigate('VoiceChat', { domain: cat.slug })}
            activeOpacity={0.7}
          >
            <View style={styles.domainTopRow}>
              <Text style={styles.domainIcon}>{cat.icon}</Text>
              <View style={styles.domainBadge}>
                <Text style={styles.domainBadgeText}>{cat.badge}</Text>
              </View>
            </View>
            <Text style={styles.domainTitle}>{cat.name}</Text>
            <Text style={styles.domainDesc}>{cat.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Daily Routine Spoken Activities */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{isHindi ? '📋 दैनिक गतिविधियाँ' : '📋 Daily Activities'}</Text>
        <TouchableOpacity
          onPress={() => onNavigate('VoiceChat', { intent: 'add_activity' })}
          style={styles.addActivityBtn}
        >
          <Text style={styles.addActivityBtnText}>{isHindi ? '+ नया जोड़ें' : '+ Add Spoken'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.activitiesContainer}>
        {activities.map((act) => (
          <TouchableOpacity
            key={act.id}
            style={[styles.activityRow, act.completed && styles.activityCompleted]}
            onPress={() => toggleActivity(act.id)}
          >
            <View style={styles.activityLeft}>
              <Text style={styles.activityCheckbox}>{act.completed ? '✅' : '⚪'}</Text>
              <View>
                <Text style={[styles.activityTitle, act.completed && styles.activityTitleDone]}>
                  {act.title}
                </Text>
                <Text style={styles.activityTime}>{act.time}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => speakAloud(isHindi ? `${act.title}। समय: ${act.time}` : `${act.title}. Time: ${act.time}`)}
              style={styles.activitySpeaker}
            >
              <Text style={styles.activitySpeakerIcon}>🔊</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Clearance Spacer so content scrolls well above dock */}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuIconText: {
    fontSize: 20,
    color: '#6D28D9',
    fontWeight: '800',
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EDE9FE',
    borderWidth: 1.5,
    borderColor: '#C4B5FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButtonText: {
    fontSize: 16,
  },
  headerGreeting: {
    fontSize: 16,
    fontWeight: '900',
    color: '#3B0764',
  },
  headerSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6D28D9',
    marginTop: 2,
  },
  speakerPill: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  speakerPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5B21B6',
  },
  promptBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    marginBottom: 20,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  promptBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  promptMicIcon: {
    fontSize: 20,
  },
  promptTextCol: {
    flex: 1,
  },
  promptTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5B21B6',
  },
  promptArrow: {
    fontSize: 18,
    fontWeight: '800',
    color: '#7C3AED',
    paddingLeft: 6,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
    textTransform: 'uppercase',
  },
  sectionBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#7C3AED',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  domainGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  domainCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  domainTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  domainIcon: {
    fontSize: 22,
  },
  domainBadge: {
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  domainBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#7C3AED',
  },
  domainTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 2,
  },
  domainDesc: {
    fontSize: 10,
    color: '#6B7280',
    lineHeight: 14,
  },
  addActivityBtn: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  addActivityBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6D28D9',
  },
  activitiesContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    padding: 8,
    marginBottom: 16,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityCompleted: {
    opacity: 0.6,
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activityCheckbox: {
    fontSize: 16,
  },
  activityTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F2937',
  },
  activityTitleDone: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  activityTime: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 1,
  },
  activitySpeaker: {
    padding: 6,
  },
  activitySpeakerIcon: {
    fontSize: 14,
  },
});
