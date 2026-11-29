// backend/src/conversation/conversation.service.ts
// KaryaVaani NestJS AI Conversation-to-Action Service

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConversationService {
  constructor(private readonly prisma: PrismaService) {}

  async startConversation(userId: string = 'demo-user-alex', domain: string = 'general', language: string = 'Hindi') {
    const convId = `conv-${Date.now()}`;
    return {
      success: true,
      conversation: {
        id: convId,
        user_id: userId,
        domain,
        language,
        status: 'active',
      },
    };
  }

  async processMessage(conversationId: string, message: string, audioUrl?: string) {
    const lower = message.toLowerCase();

    // Intent detection
    let category = 'civic';
    let title = 'Civic Complaint';
    if (lower.includes('wheat') || lower.includes('mandi') || lower.includes('crop') || lower.includes('गेहूं') || lower.includes('मंडी')) {
      category = 'kisan';
      title = 'Kisan Mandi Rates & Advice';
    } else if (lower.includes('doctor') || lower.includes('hospital') || lower.includes('fever') || lower.includes('डॉक्टर') || lower.includes('दवा')) {
      category = 'health';
      title = 'Hospital OPD Token Booking';
    } else if (lower.includes('scholarship') || lower.includes('exam') || lower.includes('छात्रवृत्ति')) {
      category = 'education';
      title = 'Post-Matric Scholarship Guidance';
    } else if (lower.includes('sales') || lower.includes('udhar') || lower.includes('खाता') || lower.includes('उधार')) {
      category = 'business';
      title = 'Vyapar Khata & Ledger Entry';
    }

    // Check missing location for civic complaints
    const hasLocation = lower.includes('ward') || lower.includes('road') || lower.includes('nagar') || lower.includes('गली') || lower.includes('रोड') || lower.includes('पास');
    const isComplete = hasLocation || category !== 'civic';

    let aiResponse = '';
    let preview = null;

    if (!isComplete) {
      aiResponse = 'स्ट्रीटलाइट की शिकायत दर्ज करने के लिए कृपया अपनी गली, सड़क का नाम या वार्ड नंबर बताएं। (Please tell me your street name or ward number)';
    } else {
      aiResponse = `धन्यवाद! आपकी ${title} का आधिकारिक प्रारूप तैयार कर लिया गया है। क्या आप इसे आगे भेजना चाहते हैं?`;
      preview = {
        title,
        category,
        description: message,
        location: hasLocation ? 'Indiranagar, Ward 14' : 'Bengaluru, Karnataka',
        fields: [
          { label: 'सेवा श्रेणी (Service)', value: category },
          { label: 'नागरिक का नाम (Citizen)', value: 'Alex Kumar' },
          { label: 'स्थान (Location)', value: 'Indiranagar, Ward 14' },
          { label: 'विवरण (Details)', value: message },
        ],
      };
    }

    return {
      success: true,
      userMessage: { id: `msg-${Date.now()}`, content: message, audio_url: audioUrl },
      aiResponse,
      isComplete,
      requestPreview: preview,
    };
  }
}
