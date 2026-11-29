// mobile/App.tsx
// KaryaVaani Mobile — React Native + Expo Application Entry Point
// Default Initial Landing Screen: VoiceChatScreen (Voice-First by design for low-literacy citizens)

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, Animated, Modal } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import Svg, { Rect, Path, Line, Circle } from 'react-native-svg';

import { VoiceChatScreen } from './src/screens/VoiceChatScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { KnowledgeScreen } from './src/screens/KnowledgeScreen';
import { RequestsScreen } from './src/screens/RequestsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { UserProfile, UserPreferences } from './src/services/api';

type ScreenName = 'VoiceChat' | 'Home' | 'Knowledge' | 'Requests' | 'Profile' | 'Auth';

export default function App() {
  // CRITICAL USER REQUIREMENT: Main landing page MUST be Voice Chat Page
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('VoiceChat');
  const [preferredLanguage, setPreferredLanguage] = useState<string>('English');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAboutVisible, setIsAboutVisible] = useState(false);
  const drawerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(drawerAnimation, {
      toValue: isDrawerOpen ? 1 : 0,
      friction: 8,
      tension: 60,
      useNativeDriver: true,
    }).start();
  }, [isDrawerOpen]);

  const mainScale = drawerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.78],
  });

  const mainTranslateX = drawerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    id: 'user_alex_kumar_001',
    name: 'Citizen',
    phone: '+91 98765 00000',
    city: 'Bangalore',
    role: 'citizen'
  });

  const isHindi = preferredLanguage === 'Hindi';

  const navigateTo = (screen: ScreenName) => {
    setCurrentScreen(screen);
  };

  const handleLoginSuccess = (user: UserProfile, token: string, preferences?: UserPreferences) => {
    setCurrentUser(user);
    if (preferences?.preferred_language) {
      setPreferredLanguage(preferences.preferred_language);
    }
    // As per user requirement: upon login, navigate directly to voice chat page
    setCurrentScreen('VoiceChat');
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'VoiceChat':
        return <VoiceChatScreen onNavigate={(screen) => navigateTo(screen as ScreenName)} preferredLanguage={preferredLanguage} />;
      case 'Home':
        return (
          <HomeScreen
            onNavigate={(screen) => navigateTo(screen as ScreenName)}
            preferredLanguage={preferredLanguage}
            userName={currentUser.name}
            onOpenDrawer={() => setIsDrawerOpen(true)}
          />
        );
      case 'Knowledge':
        return <KnowledgeScreen onNavigate={(screen) => navigateTo(screen as ScreenName)} preferredLanguage={preferredLanguage} />;
      case 'Requests':
        return <RequestsScreen preferredLanguage={preferredLanguage} />;
      case 'Profile':
        return (
          <ProfileScreen
            onLanguageChange={setPreferredLanguage}
            onSwitchUser={() => navigateTo('Auth')}
            preferredLanguage={preferredLanguage}
            userName={currentUser.name}
          />
        );
      case 'Auth':
        return (
          <AuthScreen
            onLoginSuccess={handleLoginSuccess}
            onCancel={() => navigateTo('VoiceChat')}
            preferredLanguage={preferredLanguage}
          />
        );
      default:
        return <VoiceChatScreen onNavigate={(screen) => navigateTo(screen as ScreenName)} preferredLanguage={preferredLanguage} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />
      <View style={styles.container}>
        {/* Underneath Drawer Layer (3D Scale & Slide Reference from Video) */}
        <View style={styles.drawerUnderlay}>
          {/* Drawer Top Header */}
          <View style={styles.drawerHeader}>
            <View style={styles.drawerUserRow}>
              <View style={styles.drawerAvatar}>
                <Text style={{ fontSize: 20 }}>👤</Text>
              </View>
              <View>
                <Text style={styles.drawerUserName}>{currentUser.name}</Text>
                <Text style={styles.drawerUserMeta}>{currentUser.phone} • {currentUser.city}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.drawerCloseBtn}
              onPress={() => setIsDrawerOpen(false)}
              accessibilityLabel="Close Drawer"
            >
              <Text style={styles.drawerCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Drawer Navigation Menu Items */}
          <ScrollView style={styles.drawerList} showsVerticalScrollIndicator={false}>
            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('Home'); }}
            >
              <Text style={styles.drawerItemIcon}>🗂️</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'मुख्य सेवाएं' : 'Categories'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('Requests'); }}
            >
              <Text style={styles.drawerItemIcon}>📋</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'मेरे आवेदन' : 'My Requests'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('VoiceChat'); }}
            >
              <Text style={styles.drawerItemIcon}>🎙️</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'आवाज सहायक' : 'Voice Assistant'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('Knowledge'); }}
            >
              <Text style={styles.drawerItemIcon}>🧠</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'ज्ञान भंडार' : 'Knowledge Hub'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('Home'); }}
            >
              <Text style={styles.drawerItemIcon}>📅</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'दैनिक गतिविधियां' : 'Daily Activities'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerItem}
              onPress={() => { setIsDrawerOpen(false); navigateTo('Profile'); }}
            >
              <Text style={styles.drawerItemIcon}>👤</Text>
              <Text style={styles.drawerItemText}>{isHindi ? 'खाता विवरण' : 'Account Details'}</Text>
            </TouchableOpacity>

            {/* User Request: Add About App data into the menu bar with label name (About ) */}
            <TouchableOpacity
              style={[styles.drawerItem, styles.drawerItemAbout]}
              onPress={() => { setIsDrawerOpen(false); setIsAboutVisible(true); }}
            >
              <Text style={styles.drawerItemIcon}>ℹ️</Text>
              <Text style={[styles.drawerItemText, { color: '#FDE047' }]}>About</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Drawer Bottom Session Action (Vertical format) */}
          <View style={styles.drawerFooter}>
            <TouchableOpacity
              style={styles.drawerLogoutBtn}
              onPress={() => {
                setIsDrawerOpen(false);
                navigateTo('Auth');
              }}
            >
              <Text style={styles.drawerLogoutText}>🚪 {isHindi ? 'प्रवेश / खाता बदलें' : 'Sign In / Switch User'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3D Animated Scale & Slide Main Application Stage */}
        <Animated.View
          style={[
            styles.animatedMainStage,
            {
              transform: [
                { translateX: mainTranslateX },
                { scale: mainScale },
              ],
            },
            isDrawerOpen && styles.animatedMainStageOpen,
          ]}
        >
          {/* Active Screen */}
          <View style={styles.screenWrapper}>
            {renderCurrentScreen()}
          </View>

          {/* Global Bottom Navigation Dock with Elevated Center Microphone */}
          {currentScreen !== 'Auth' && (
            <View style={[styles.bottomDock, isDrawerOpen && styles.bottomDockOpen]}>
              {/* 1. Home */}
              <TouchableOpacity
                style={styles.dockItem}
                onPress={() => navigateTo('Home')}
                accessibilityLabel="Home"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={currentScreen === 'Home' ? '#6D28D9' : '#6B7280'} strokeWidth={2}>
                  <Path d="M3 9.5L12 3l9 6.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" />
                </Svg>
                <Text style={[styles.dockLabel, currentScreen === 'Home' && styles.dockLabelActive]}>
                  {isHindi ? 'मुख्य पृष्ठ' : 'Home'}
                </Text>
              </TouchableOpacity>

              {/* 2. Know All */}
              <TouchableOpacity
                style={styles.dockItem}
                onPress={() => navigateTo('Knowledge')}
                accessibilityLabel="Knowledge Hub"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={currentScreen === 'Knowledge' ? '#6D28D9' : '#6B7280'} strokeWidth={2}>
                  <Circle cx={12} cy={12} r={10} />
                  <Path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
                </Svg>
                <Text style={[styles.dockLabel, currentScreen === 'Knowledge' && styles.dockLabelActive]}>
                  {isHindi ? 'ज्ञान भंडार' : 'Know All'}
                </Text>
              </TouchableOpacity>

              {/* 3. Center Elevated Voice Chat Hero Mic Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.centerOrbButton}
                onPress={() => navigateTo('VoiceChat')}
                accessibilityLabel="Voice Assistant"
              >
                <View style={[styles.orbInner, currentScreen === 'VoiceChat' && styles.orbInnerActive]}>
                  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
                    <Rect x="9" y="2" width="6" height="11" rx="3" fill="#FFFFFF" fillOpacity={0.95} />
                    <Path d="M5 10v1a7 7 0 0 0 14 0v-1" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                    <Line x1="12" y1="18" x2="12" y2="22" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                    <Line x1="8" y1="22" x2="16" y2="22" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                    <Path d="M2 9a11 11 0 0 0 0 4" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
                    <Path d="M22 9a11 11 0 0 1 0 4" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
                  </Svg>
                </View>
              </TouchableOpacity>

              {/* 4. Requests */}
              <TouchableOpacity
                style={styles.dockItem}
                onPress={() => navigateTo('Requests')}
                accessibilityLabel="Requests"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={currentScreen === 'Requests' ? '#6D28D9' : '#6B7280'} strokeWidth={2}>
                  <Path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <Rect x="9" y="3" width="6" height="4" rx="2" />
                  <Path d="M9 14l2 2 4-4" />
                </Svg>
                <Text style={[styles.dockLabel, currentScreen === 'Requests' && styles.dockLabelActive]}>
                  {isHindi ? 'आवेदन' : 'Requests'}
                </Text>
              </TouchableOpacity>

              {/* 5. Profile */}
              <TouchableOpacity
                style={styles.dockItem}
                onPress={() => navigateTo('Profile')}
                accessibilityLabel="Profile"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={currentScreen === 'Profile' ? '#6D28D9' : '#6B7280'} strokeWidth={2}>
                  <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <Circle cx={12} cy={7} r={4} />
                </Svg>
                <Text style={[styles.dockLabel, currentScreen === 'Profile' && styles.dockLabelActive]}>
                  {isHindi ? 'प्रोफ़ाइल' : 'Profile'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Tap-to-Close Interceptor when stage is scaled */}
          {isDrawerOpen && (
            <TouchableOpacity
              style={styles.scaledStageTapInterceptor}
              activeOpacity={1}
              onPress={() => setIsDrawerOpen(false)}
            />
          )}
        </Animated.View>

        {/* About KaryaVaani Modal (as requested from image) */}
        <Modal
          visible={isAboutVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsAboutVisible(false)}
        >
          <View style={styles.aboutModalBackdrop}>
            <View style={styles.aboutModalCard}>
              <View style={styles.aboutModalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 18 }}>🌟</Text>
                  <Text style={styles.aboutModalTitle}>About KaryaVaani</Text>
                </View>
                <TouchableOpacity
                  style={styles.aboutCloseBtn}
                  onPress={() => setIsAboutVisible(false)}
                >
                  <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#6B7280' }}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.aboutModalDescription}>
                A multilingual, voice-first AI platform designed to make essential digital services accessible to everyone in India, regardless of their language, literacy level or technical knowledge.
              </Text>

              <View style={styles.aboutQuoteBox}>
                <Text style={styles.aboutQuoteText}>
                  "Nobody should be excluded from essential digital services because they cannot read, type or navigate complicated applications. Just speak, and get things done."
                </Text>
              </View>

              <Text style={styles.aboutFooterText}>
                KaryaVaani — Your Voice. Your Actions. • Made for All of India 🇮🇳
              </Text>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF5FF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FAF5FF',
  },
  screenWrapper: {
    flex: 1,
  },
  bottomDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(221, 214, 254, 0.6)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 8,
  },
  dockItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dockLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    marginTop: 2,
  },
  dockLabelActive: {
    color: '#6D28D9',
  },
  centerOrbButton: {
    position: 'relative',
    top: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    elevation: 10,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  orbInnerActive: {
    backgroundColor: '#6D28D9',
    borderColor: '#EDE9FE',
  },
  drawerUnderlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '100%',
    backgroundColor: '#1E1B4B',
    paddingTop: Platform.OS === 'ios' ? 44 : 20,
    paddingHorizontal: 16,
    zIndex: 1,
  },
  animatedMainStage: {
    flex: 1,
    backgroundColor: '#FAF5FF',
    zIndex: 10,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: -10, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 20,
  },
  animatedMainStageOpen: {
    borderRadius: 36,
    overflow: 'hidden',
  },
  bottomDockOpen: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  scaledStageTapInterceptor: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
    width: '68%',
  },
  drawerUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  drawerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#A78BFA',
  },
  drawerUserName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  drawerUserMeta: {
    color: '#DDD6FE',
    fontSize: 10,
    marginTop: 1,
  },
  drawerCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerCloseText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  drawerList: {
    flex: 1,
    paddingTop: 12,
    width: '68%',
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 10,
    marginBottom: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  drawerItemAbout: {
    backgroundColor: 'rgba(253, 224, 71, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.3)',
  },
  drawerItemIcon: {
    fontSize: 16,
  },
  drawerItemText: {
    color: '#F3E8FF',
    fontSize: 12,
    fontWeight: '700',
  },
  drawerFooter: {
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    width: '68%',
  },
  drawerLogoutBtn: {
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.3)',
  },
  drawerLogoutText: {
    color: '#FDA4AF',
    fontSize: 11,
    fontWeight: '800',
  },
  aboutModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  aboutModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 25,
  },
  aboutModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  aboutModalTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#3B0764',
  },
  aboutCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutModalDescription: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 18,
    marginBottom: 14,
  },
  aboutQuoteBox: {
    backgroundColor: '#FAF5FF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 14,
  },
  aboutQuoteText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#581C87',
    lineHeight: 16,
  },
  aboutFooterText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7E22CE',
    textAlign: 'center',
  },
});
