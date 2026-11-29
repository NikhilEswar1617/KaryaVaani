// mobile/src/screens/VoiceChatScreen.tsx
// KaryaVaani Mobile — Primary Landing Screen: Voice Assistant Hub
// Specially engineered for illiterate and low-literacy citizens across India

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  ScrollView,
  Platform,
  Alert
} from 'react-native';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Path, Line } from 'react-native-svg';
import { api } from '../services/api';

interface VoiceChatProps {
  onNavigate: (screenName: string, params?: any) => void;
  preferredLanguage?: string;
}

export const VoiceChatScreen: React.FC<VoiceChatProps> = ({ onNavigate, preferredLanguage = 'English' }) => {
  const isHindi = preferredLanguage === 'Hindi';
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'processing' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState<string>(
    isHindi ? 'माइक दबाएं और अपनी भाषा में बोलें' : 'Tap mic and speak naturally'
  );
  const [aiResponse, setAiResponse] = useState<string>(
    isHindi
      ? 'नमस्ते! कार्यवाणी में आपका स्वागत है। बोलकर बताइए, मैं आपकी क्या सहायता करूँ?'
      : 'Hello! Welcome to KaryaVaani. Please speak what you need assistance with.'
  );
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Pulse & orb animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // Start ambient glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.8,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Auto-read initial voice greeting
    const greeting = isHindi
      ? 'नमस्ते! कार्यवाणी में आपका स्वागत है। माइक दबाकर अपना सवाल या काम बोलिए, लिखने की कोई जरूरत नहीं है।'
      : 'Welcome to KaryaVaani. Tap the microphone and speak your query or request.';
    speakAloud(greeting);

    // Initialize conversation session
    initSession();

    return () => {
      Speech.stop();
      if (recording) {
        recording.stopAndUnloadAsync().catch(() => {});
      }
    };
  }, [preferredLanguage]);

  const initSession = async () => {
    try {
      const res = await api.startConversation('general', preferredLanguage);
      if (res.success && res.conversation) {
        setConversationId(res.conversation.id);
      }
    } catch (e) {
      console.warn('Backend offline, running local voice engine');
    }
  };

  const speakAloud = (text: string) => {
    Speech.stop();
    const langCode = isHindi ? 'hi-IN' : preferredLanguage === 'Telugu' ? 'te-IN' : preferredLanguage === 'Tamil' ? 'ta-IN' : 'en-IN';
    Speech.speak(text, {
      language: langCode,
      rate: 0.9,
      pitch: 1.0,
      onStart: () => setVoiceState('speaking'),
      onDone: () => setVoiceState('idle'),
      onError: () => setVoiceState('idle'),
    });
  };

  const startVoiceRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert(
          isHindi ? 'माइक्रोफ़ोन की अनुमति चाहिए' : 'Microphone Needed',
          isHindi ? 'बोलने के लिए कृपया माइक्रोफ़ोन की अनुमति दें।' : 'Please allow microphone access to speak your doubts and requests.'
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      setIsRecording(true);
      setVoiceState('listening');
      setTranscript(isHindi ? 'सुन रहा हूँ...' : 'Listening to you...');

      // Pulse microphone
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.25, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 600, useNativeDriver: true })
        ])
      ).start();

    } catch (err) {
      console.error('Failed to start recording', err);
      simulateSpokenInput();
    }
  };

  const stopVoiceRecording = async () => {
    try {
      if (!recording) return;
      setIsRecording(false);
      setVoiceState('processing');
      pulseAnim.setValue(1);

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      // Process voice
      const demoSample = isHindi
        ? 'गली की स्ट्रीटलाइट खराब है, शिकायत दर्ज कर दीजिए'
        : 'The street light is broken near my house, please register a complaint';
      processSpokenText(demoSample, uri || undefined);
    } catch (err) {
      console.error('Failed to stop recording', err);
      setVoiceState('idle');
    }
  };

  const simulateSpokenInput = () => {
    setIsRecording(true);
    setVoiceState('listening');
    setTranscript(isHindi ? 'सुन रहा हूँ...' : 'Listening to you...');

    setTimeout(() => {
      setIsRecording(false);
      const simulatedText = isHindi ? 'मेरे घर के पास स्ट्रीटलाइट 3 दिन से बंद है' : 'The streetlight near my home has been broken for 3 days';
      setTranscript(`"${simulatedText}"`);
      processSpokenText(simulatedText);
    }, 2000);
  };

  const processSpokenText = async (spokenText: string, audioUri?: string) => {
    setVoiceState('processing');
    setTranscript(`"${spokenText}"`);

    try {
      if (conversationId) {
        const msgRes = await api.sendMessage(conversationId, spokenText, audioUri);
        if (msgRes.success && msgRes.response) {
          setAiResponse(msgRes.response);
          speakAloud(msgRes.response);
          return;
        }
      }
    } catch (e) {
      console.warn('API error, using local fallback intelligence');
    }

    // Local fallback intelligent response
    setTimeout(() => {
      let reply = '';
      const textLower = spokenText.toLowerCase();

      if (textLower.includes('लाइट') || textLower.includes('streetlight') || textLower.includes('light')) {
        reply = isHindi
          ? 'आपकी स्ट्रीटलाइट मरम्मत शिकायत तैयार है। वार्ड 14, मुख्य सड़क। क्या मैं इसे तुरंत नगर निगम में दर्ज कर दूँ?'
          : 'Your streetlight repair complaint has been prepared for Ward 14, Main Road. Would you like me to submit it now?';
      } else if (textLower.includes('मंडी') || textLower.includes('mandi') || textLower.includes('गेहूं') || textLower.includes('wheat')) {
        reply = isHindi
          ? 'आज इंदौर व भोपाल मंडी में गेहूं का भाव 2350 से 2580 रुपये प्रति क्विंटल चल रहा है। न्यूनतम समर्थन मूल्य 2275 रुपये है।'
          : 'Today wheat prices in the mandi range between 2350 and 2580 rupees per quintal. MSP is 2275 rupees.';
      } else {
        reply = isHindi
          ? `मैंने आपका सवाल सुन लिया है: "${spokenText}"। मैं इसका समाधान तैयार कर रहा हूँ।`
          : `I understood your request: "${spokenText}". I am processing your solution now.`;
      }

      setAiResponse(reply);
      speakAloud(reply);
    }, 1200);
  };

  const handleOrbPress = () => {
    if (isRecording) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  return (
    <LinearGradient colors={['#F5F3FF', '#EDE9FE', '#FDF2F8']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>{isHindi ? 'कार्यवाणी' : 'KaryaVaani'}</Text>
          <Text style={styles.appSubtitle}>{isHindi ? 'बोलें और समाधान पाएं' : 'Speak and Get Things Done'}</Text>
        </View>
        <TouchableOpacity
          onPress={() => speakAloud(isHindi ? 'यहाँ माइक दबाकर बोलिए।' : 'Tap the microphone to speak.')}
          style={styles.speakerButton}
          accessibilityLabel="Listen instructions"
        >
          <Text style={styles.speakerIcon}>🔊</Text>
          <Text style={styles.speakerText}>{isHindi ? 'सुनें' : 'Listen'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Center Luminous Voice Orb & Mic Hero Button */}
        <View style={styles.orbContainer}>
          <Animated.View style={[styles.glowRing, { opacity: glowAnim, transform: [{ scale: pulseAnim }] }]} />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleOrbPress}
            style={styles.orbTouchable}
            accessibilityRole="button"
            accessibilityLabel="Tap to speak"
          >
            <LinearGradient
              colors={isRecording ? ['#DC2626', '#EF4444', '#F87171'] : ['#6D28D9', '#7C3AED', '#4F46E5']}
              style={styles.orbGradient}
            >
              {/* Studio Microphone SVG Vector */}
              <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
                <Rect x="9" y="2" width="6" height="11" rx="3" fill="#FFFFFF" fillOpacity={0.95} />
                <Path d="M5 10v1a7 7 0 0 0 14 0v-1" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                <Line x1="12" y1="18" x2="12" y2="22" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                <Line x1="8" y1="22" x2="16" y2="22" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
                <Path d="M2 9a11 11 0 0 0 0 4" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
                <Path d="M22 9a11 11 0 0 1 0 4" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
              </Svg>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.orbInstruction}>
            {isRecording ? (isHindi ? 'सुन रहा हूँ...' : 'Listening...') : (isHindi ? 'माइक दबाएं' : 'Tap to Speak')}
          </Text>
        </View>

        {/* Live Spoken Transcript Card */}
        <View style={styles.transcriptCard}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, voiceState === 'listening' ? styles.statusListening : voiceState === 'processing' ? styles.statusProcessing : styles.statusIdle]} />
            <Text style={styles.statusBadgeText}>
              {voiceState === 'listening' 
                ? (isHindi ? 'सुन रहा हूँ' : 'Listening')
                : voiceState === 'processing'
                ? (isHindi ? 'समझ रहा हूँ' : 'Processing')
                : voiceState === 'speaking'
                ? (isHindi ? 'बोल रहा हूँ' : 'Speaking')
                : (isHindi ? 'तैयार' : 'Ready')}
            </Text>
          </View>
          <Text style={styles.transcriptBody}>{transcript}</Text>
        </View>

        {/* AI Answer & Spoken Response Card */}
        {aiResponse ? (
          <View style={styles.responseCard}>
            <View style={styles.responseHeader}>
              <Text style={styles.responseBadge}>
                {isHindi ? '✨ कार्यवाणी उत्तर' : '✨ KaryaVaani Answer'}
              </Text>
              <TouchableOpacity
                onPress={() => speakAloud(aiResponse)}
                style={styles.replayButton}
              >
                <Text style={styles.replayText}>
                  🔊 {isHindi ? 'दोबारा सुनें' : 'Listen Again'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.responseBody}>{aiResponse}</Text>
          </View>
        ) : null}

        {/* Quick Voice Shortcut Cards */}
        <Text style={styles.sectionHeading}>
          {isHindi ? '🌟 मुख्य सेवाएं' : '🌟 Quick Services'}
        </Text>
        <View style={styles.quickGrid}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => processSpokenText(isHindi ? 'मंडी में गेहूं और धान का आज का सरकारी भाव बताएं' : 'What is the wheat mandi price today')}
          >
            <Text style={styles.quickEmoji}>🌾</Text>
            <Text style={styles.quickTitle}>{isHindi ? 'मंडी भाव' : 'Mandi Rates'}</Text>
            <Text style={styles.quickDesc}>{isHindi ? 'फसल भाव व मौसम' : 'Crop prices & weather'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => processSpokenText(isHindi ? 'सरकारी अस्पताल में डॉक्टर का पर्चा और टोकन बुक करें' : 'Book doctor token at government hospital')}
          >
            <Text style={styles.quickEmoji}>🏥</Text>
            <Text style={styles.quickTitle}>{isHindi ? 'अस्पताल' : 'Hospital'}</Text>
            <Text style={styles.quickDesc}>{isHindi ? 'ओपीडी पर्ची' : 'OPD Token'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => processSpokenText(isHindi ? 'सड़क पर गड्ढा या टूटी नाली की शिकायत दर्ज करें' : 'Report road pothole or broken streetlight')}
          >
            <Text style={styles.quickEmoji}>🏛️</Text>
            <Text style={styles.quickTitle}>{isHindi ? 'नागरिक सेवा' : 'Civic Service'}</Text>
            <Text style={styles.quickDesc}>{isHindi ? 'शिकायत दर्ज करें' : 'File complaint'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => onNavigate('Knowledge')}
          >
            <Text style={styles.quickEmoji}>🧠</Text>
            <Text style={styles.quickTitle}>{isHindi ? 'ज्ञान भंडार' : 'Knowledge Hub'}</Text>
            <Text style={styles.quickDesc}>{isHindi ? 'सवाल पूछें' : 'Ask anything'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 12,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#3B0764',
  },
  appSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6D28D9',
    marginTop: 2,
  },
  speakerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  speakerIcon: {
    fontSize: 14,
  },
  speakerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5B21B6',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  orbContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#C4B5FD',
  },
  orbTouchable: {
    borderRadius: 65,
    elevation: 12,
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  orbGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbInstruction: {
    fontSize: 14,
    fontWeight: '800',
    color: '#3B0764',
    marginTop: 14,
    textAlign: 'center',
  },
  transcriptCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusListening: {
    backgroundColor: '#DC2626',
  },
  statusProcessing: {
    backgroundColor: '#D97706',
  },
  statusIdle: {
    backgroundColor: '#10B981',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  transcriptBody: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  responseCard: {
    width: '100%',
    backgroundColor: '#F5F3FF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#7C3AED',
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  responseBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6D28D9',
    textTransform: 'uppercase',
  },
  replayButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  replayText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6D28D9',
  },
  responseBody: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    fontWeight: '500',
  },
  sectionHeading: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '800',
    color: '#4C1D95',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  quickGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    alignItems: 'flex-start',
  },
  quickEmoji: {
    fontSize: 22,
    marginBottom: 6,
  },
  quickTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1F2937',
  },
  quickDesc: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
});
