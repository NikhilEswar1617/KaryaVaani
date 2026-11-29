// mobile/src/screens/RequestsScreen.tsx
// KaryaVaani Mobile — Real-Time Request Tracking & Status

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform
} from 'react-native';
import * as Speech from 'expo-speech';

interface RequestsProps {
  preferredLanguage?: string;
}

export const RequestsScreen: React.FC<RequestsProps> = ({ preferredLanguage = 'English' }) => {
  const isHindi = preferredLanguage === 'Hindi';

  const [activeRequest, setActiveRequest] = useState({
    tracking_number: 'BLR-9812',
    title: isHindi ? 'स्ट्रीटलाइट मरम्मत शिकायत' : 'Streetlight Repair Complaint',
    category: isHindi ? 'नागरिक सेवा' : 'Civic Complaint',
    status: isHindi ? 'प्रगति पर' : 'In Progress',
    location: isHindi ? 'वार्ड 14, इंदिरानगर, मुख्य सड़क' : 'Ward 14, Indiranagar, Main Road',
    date: isHindi ? 'आज दर्ज किया गया' : 'Submitted Today',
    current_stage: 3,
  });

  const stages = [
    { num: 1, name: isHindi ? 'शिकायत दर्ज हुई' : 'Request Submitted', note: isHindi ? 'आधिकारिक टिकट संख्या 9812 पंजीकृत' : 'Official ticket BLR-9812 created', time: '10:24 AM' },
    { num: 2, name: isHindi ? 'स्वर सत्यापन पूर्ण' : 'AI Voice Verified', note: isHindi ? 'बोलकर पुष्टि प्रमाणित की गई' : 'Read-aloud confirmation authenticated', time: '10:25 AM' },
    { num: 3, name: isHindi ? 'विभागीय अधिकारी नियुक्त' : 'Department Assigned', note: isHindi ? 'कनिष्ठ अभियंता को सौंपा गया' : 'Assigned to Ward 14 Junior Engineer', time: isHindi ? 'प्रगति पर' : 'In Progress' },
    { num: 4, name: isHindi ? 'समस्या का समाधान' : 'Issue Resolved', note: isHindi ? 'तस्वीर प्रमाण व नागरिक पुष्टि' : 'Photographic proof & citizen verification', time: isHindi ? '24 घंटे' : 'Estimated 24h' }
  ];

  const speakTrackingStatus = () => {
    Speech.stop();
    const spoken = isHindi
      ? `आपकी शिकायत संख्या बीएलआर 9812 वार्ड 14 कनिष्ठ अभियंता को सौंपी जा चुकी है। कार्य प्रगति पर है।`
      : `Your streetlight repair request number BLR 9812 is currently in progress and assigned to Ward 14 Junior Engineer.`;
    Speech.speak(spoken, { language: isHindi ? 'hi-IN' : 'en-IN', rate: 0.95 });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{isHindi ? 'मेरे आवेदन' : 'My Requests'}</Text>
          <Text style={styles.subtitle}>{isHindi ? 'स्थिति ट्रैकिंग' : 'Track Status'}</Text>
        </View>
        <TouchableOpacity onPress={speakTrackingStatus} style={styles.speakButton}>
          <Text style={styles.speakButtonText}>🔊 {isHindi ? 'स्थिति सुनें' : 'Listen Status'}</Text>
        </TouchableOpacity>
      </View>

      {/* Ticket Details Card */}
      <View style={styles.ticketCard}>
        <View style={styles.ticketHeader}>
          <Text style={styles.ticketBadge}>⚡ {activeRequest.category}</Text>
          <Text style={styles.ticketNumber}>#{activeRequest.tracking_number}</Text>
        </View>
        <Text style={styles.ticketTitle}>{activeRequest.title}</Text>
        <Text style={styles.ticketLocation}>📍 {activeRequest.location}</Text>
        <Text style={styles.ticketDate}>🕒 {activeRequest.date}</Text>
      </View>

      {/* 4-Stage Live Tracking Stepper */}
      <Text style={styles.timelineHeading}>
        {isHindi ? '📊 4-चरण लाइव स्थिति' : '📊 4-Stage Live Progress'}
      </Text>

      <View style={styles.timelineCard}>
        {stages.map((stage) => {
          const isDone = stage.num < activeRequest.current_stage;
          const isCurrent = stage.num === activeRequest.current_stage;
          return (
            <View key={stage.num} style={styles.timelineRow}>
              <View style={styles.timelineLeftCol}>
                <View style={[styles.timelineNode, isDone ? styles.nodeDone : isCurrent ? styles.nodeCurrent : styles.nodePending]}>
                  <Text style={styles.nodeText}>{isDone ? '✓' : stage.num}</Text>
                </View>
                {stage.num < 4 && <View style={[styles.timelineConnector, isDone ? styles.connDone : styles.connPending]} />}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineTextRow}>
                  <Text style={[styles.stageName, isCurrent && styles.stageCurrentName]}>{stage.name}</Text>
                  <Text style={styles.stageTime}>{stage.time}</Text>
                </View>
                <Text style={styles.stageNote}>{stage.note}</Text>
              </View>
            </View>
          );
        })}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  speakButton: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  speakButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5B21B6',
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 16,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0D9488',
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ticketNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B7280',
  },
  ticketTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 6,
  },
  ticketLocation: {
    fontSize: 12,
    color: '#4B5563',
    marginBottom: 4,
  },
  ticketDate: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  timelineHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineLeftCol: {
    alignItems: 'center',
    width: 32,
    marginRight: 10,
  },
  timelineNode: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: {
    backgroundColor: '#059669',
  },
  nodeCurrent: {
    backgroundColor: '#7C3AED',
  },
  nodePending: {
    backgroundColor: '#E5E7EB',
  },
  nodeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  connDone: {
    backgroundColor: '#059669',
  },
  connPending: {
    backgroundColor: '#E5E7EB',
  },
  timelineContent: {
    flex: 1,
  },
  timelineTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  stageCurrentName: {
    color: '#7C3AED',
    fontWeight: '800',
  },
  stageTime: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  stageNote: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
});
