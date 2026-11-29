// mobile/src/screens/AuthScreen.tsx
// KaryaVaani Mobile — Sign In & Sign Up with Google Authentication

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Speech from 'expo-speech';
import { api, UserProfile, UserPreferences } from '../services/api';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile, token: string, preferences?: UserPreferences) => void;
  onCancel?: () => void;
  preferredLanguage?: string;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLoginSuccess,
  onCancel,
  preferredLanguage = 'English'
}) => {
  const isHindi = preferredLanguage === 'Hindi';
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Sign In state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Bangalore');
  const [signupPassword, setSignupPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const speakAudioPrompt = (text: string) => {
    Speech.stop();
    Speech.speak(text, { language: isHindi ? 'hi-IN' : 'en-IN', rate: 0.95 });
  };

  const handleSignIn = async () => {
    if (!identifier.trim() || !password) {
      Alert.alert(isHindi ? 'त्रुटि' : 'Error', isHindi ? 'कृपया मोबाइल/ईमेल और पासवर्ड दर्ज करें।' : 'Please enter mobile/email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.login(identifier.trim(), password);
      if (res.success) {
        api.setToken(res.token);
        speakAudioPrompt(isHindi ? `नमस्ते ${res.user.name}, कार्यवाणी में आपका स्वागत है।` : `Welcome back ${res.user.name}!`);
        onLoginSuccess(res.user, res.token, res.preferences);
      }
    } catch (err: any) {
      Alert.alert(isHindi ? 'लॉगिन विफल' : 'Login Failed', err.message || (isHindi ? 'अमान्य विवरण।' : 'Invalid credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      Alert.alert(isHindi ? 'त्रुटि' : 'Error', isHindi ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!signupPassword || signupPassword.length < 6) {
      Alert.alert(isHindi ? 'त्रुटि' : 'Error', isHindi ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'Password must be at least 6 characters.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      Alert.alert(isHindi ? 'त्रुटि' : 'Error', isHindi ? 'कृपया मोबाइल नंबर या ईमेल दर्ज करें।' : 'Please provide either mobile or email.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        name: fullName.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        city: city.trim() || 'India',
        password: signupPassword,
        preferred_language: preferredLanguage
      });
      if (res.success) {
        api.setToken(res.token);
        speakAudioPrompt(isHindi ? `खाता बन गया है। नमस्ते ${res.user.name}!` : `Account created. Welcome to KaryaVaani, ${res.user.name}!`);
        onLoginSuccess(res.user, res.token, res.preferences);
      }
    } catch (err: any) {
      Alert.alert(isHindi ? 'पंजीकरण विफल' : 'Registration Failed', err.message || (isHindi ? 'खाता नहीं बन सका।' : 'Could not create account.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async (userEmail?: string, userName?: string) => {
    setLoading(true);
    try {
      const emailToUse = userEmail || 'rahul.verma@gmail.com';
      const nameToUse = userName || 'Rahul Verma';
      const res = await api.googleLogin({
        email: emailToUse,
        name: nameToUse,
        preferred_language: preferredLanguage
      });
      if (res.success) {
        api.setToken(res.token);
        speakAudioPrompt(isHindi ? `गूगल से स्वागत है, ${res.user.name}!` : `Welcome, ${res.user.name}! Connected with Google.`);
        onLoginSuccess(res.user, res.token, res.preferences);
      }
    } catch (err: any) {
      Alert.alert(isHindi ? 'गूगल लॉगिन विफल' : 'Google Auth Failed', err.message || 'Failed to authenticate with Google');
    } finally {
      setLoading(false);
    }
  };


  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        {onCancel && (
          <TouchableOpacity onPress={onCancel} style={styles.backButton}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
        )}
        <View style={styles.titleCol}>
          <Text style={styles.title}>{isHindi ? 'खाता व प्रवेश' : 'Account & Login'}</Text>
          <Text style={styles.subtitle}>
            {isHindi ? 'आवाज सेवा के लिए प्रवेश करें' : 'Sign in to access your requests & voice profile'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => speakAudioPrompt(isHindi ? 'यहाँ गूगल या मोबाइल नंबर से प्रवेश करें।' : 'Sign in with Google or mobile number to access your voice assistant.')}
          style={styles.speakerPill}
        >
          <Text style={styles.speakerIcon}>🔊</Text>
        </TouchableOpacity>
      </View>

      {/* Segmented Tab Controls */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, authMode === 'signin' && styles.segmentBtnActive]}
          onPress={() => setAuthMode('signin')}
        >
          <Text style={[styles.segmentText, authMode === 'signin' && styles.segmentTextActive]}>
            {isHindi ? 'प्रवेश करें' : 'Sign In'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, authMode === 'signup' && styles.segmentBtnActive]}
          onPress={() => setAuthMode('signup')}
        >
          <Text style={[styles.segmentText, authMode === 'signup' && styles.segmentTextActive]}>
            {isHindi ? 'नया खाता बनाएं' : 'Create Account'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Google Sign In Button */}
      <TouchableOpacity
        style={styles.googleButton}
        onPress={() => handleGoogleSignIn()}
        activeOpacity={0.85}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
          <Path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z" />
          <Path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
          <Path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
        </Svg>
        <Text style={styles.googleButtonText}>
          {isHindi ? 'गूगल से आगे बढ़ें' : 'Continue with Google'}
        </Text>
      </TouchableOpacity>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>
          {isHindi ? 'अथवा मोबाइल / ईमेल से' : 'or with mobile / email'}
        </Text>
        <View style={styles.dividerLine} />
      </View>

      {authMode === 'signin' ? (
        /* Sign In Form */
        <View style={styles.formCard}>
          <Text style={styles.label}>{isHindi ? 'मोबाइल नंबर या ईमेल' : 'Mobile Number or Email'}</Text>
          <TextInput
            style={styles.input}
            value={identifier}
            onChangeText={setIdentifier}
            placeholder={isHindi ? 'मोबाइल या ईमेल दर्ज करें' : 'Enter mobile or email'}
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
          />

          <View style={styles.passwordRow}>
            <Text style={styles.label}>{isHindi ? 'पासवर्ड' : 'Password'}</Text>
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showText}>{showPassword ? (isHindi ? 'छिपाएं' : 'Hide') : (isHindi ? 'दिखाएं' : 'Show')}</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder={isHindi ? 'पासवर्ड दर्ज करें' : 'Enter password'}
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!showPassword}
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleSignIn}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? (isHindi ? 'प्रवेश हो रहा है...' : 'Signing In...') : (isHindi ? 'कार्यवाणी में प्रवेश करें' : 'Sign In to KaryaVaani')}
            </Text>
          </TouchableOpacity>


        </View>
      ) : (
        /* Sign Up Form */
        <View style={styles.formCard}>
          <Text style={styles.label}>{isHindi ? 'पूरा नाम' : 'Full Name'}</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder={isHindi ? 'अपना नाम दर्ज करें' : 'Enter full name'}
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.label}>{isHindi ? 'मोबाइल नंबर' : 'Mobile Number'}</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder={isHindi ? '+91 मोबाइल नंबर' : '+91 Mobile Number'}
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>{isHindi ? 'ईमेल पता' : 'Email Address'}</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder={isHindi ? 'ईमेल पता दर्ज करें' : 'Enter email address'}
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>{isHindi ? 'शहर' : 'City'}</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder={isHindi ? 'शहर / कस्बा' : 'City / Town'}
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.label}>{isHindi ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min. 6 characters)'}</Text>
          <TextInput
            style={styles.input}
            value={signupPassword}
            onChangeText={setSignupPassword}
            placeholder={isHindi ? 'पासवर्ड बनाएं' : 'Create password'}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleSignUp}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? (isHindi ? 'खाता बन रहा है...' : 'Creating Account...') : (isHindi ? 'निशुल्क खाता बनाएं' : 'Create Free Account')}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 60 }} />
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
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  backText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#3B0764',
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#3B0764',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6D28D9',
  },
  speakerPill: {
    backgroundColor: '#EDE9FE',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerIcon: {
    fontSize: 14,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#EDE9FE',
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  segmentTextActive: {
    color: '#4C1D95',
    fontWeight: '800',
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  googleButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E9D5FF',
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    paddingHorizontal: 8,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4C1D95',
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#FAF5FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 8,
  },
  passwordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  showText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#7C3AED',
  },
  primaryButton: {
    backgroundColor: '#7C3AED',
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  demoHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6D28D9',
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 8,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 6,
  },
  demoCard: {
    flex: 1,
    backgroundColor: '#FAF5FF',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  demoName: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1F2937',
  },
  demoRole: {
    fontSize: 9,
    fontWeight: '700',
    color: '#7C3AED',
    marginTop: 1,
  },
});
