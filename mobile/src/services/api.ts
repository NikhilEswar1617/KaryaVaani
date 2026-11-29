// mobile/src/services/api.ts
// KaryaVaani Mobile API Service Client

export const API_BASE_URL = 'http://10.0.2.2:3000/api'; // Android Emulator default; use host IP for physical device / iOS

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  city: string;
  role: string;
}

export interface UserPreferences {
  preferred_language: string;
  text_scale: string;
  high_contrast: number;
  always_read_aloud: number;
  input_mode: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  name_hi: string;
  icon: string;
  badge: string;
  description: string;
}

export interface ServiceRequest {
  id: string;
  tracking_number: string;
  title: string;
  description: string;
  category_slug: string;
  current_stage: number;
  status: string;
  created_at: string;
}

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {})
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Network request failed');
    }
    return data;
  }

  async login(phoneOrEmail: string, password?: string) {
    return this.request<{ success: boolean; token: string; user: UserProfile; preferences: UserPreferences }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: phoneOrEmail, password })
    });
  }

  async register(userData: { name: string; phone?: string; email?: string; password: string; city?: string; preferred_language?: string }) {
    return this.request<{ success: boolean; token: string; user: UserProfile; preferences: UserPreferences }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async googleLogin(googleData: { email: string; name?: string; googleId?: string; avatarUrl?: string; preferred_language?: string; city?: string }) {
    return this.request<{ success: boolean; token: string; user: UserProfile; preferences: UserPreferences }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(googleData)
    });
  }

  async guestLogin() {
    return this.request<{ success: boolean; token: string; user: UserProfile; preferences: UserPreferences }>('/auth/guest', {
      method: 'POST',
      body: JSON.stringify({})
    });
  }

  async getCategories() {
    return this.request<{ success: boolean; categories: ServiceCategory[] }>('/categories');
  }

  async startConversation(domain: string = 'general', language: string = 'Hindi') {
    return this.request<{ success: boolean; conversation: any }>('/conversations', {
      method: 'POST',
      body: JSON.stringify({ domain, language })
    });
  }

  async sendMessage(conversationId: string, message: string, audioUrl?: string) {
    return this.request<{
      success: boolean;
      userMessage: any;
      aiResponse: string;
      extractedEntities: any;
      isComplete: boolean;
      requestPreview: any;
    }>(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message, audioUrl })
    });
  }

  async submitRequest(payload: any) {
    return this.request<{ success: boolean; request: ServiceRequest }>('/requests', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async confirmRequest(requestId: string, readAloudConfirmed: boolean = true) {
    return this.request<{ success: boolean; request: ServiceRequest; confirmation: any }>(`/requests/${requestId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ readAloudConfirmed, explicitConsentGiven: true })
    });
  }

  async getRequestStatus(requestId: string) {
    return this.request<{ success: boolean; request: ServiceRequest; history: any[]; stages: any[] }>(`/requests/${requestId}/status`);
  }

  async getMyRequests() {
    return this.request<{ success: boolean; requests: ServiceRequest[] }>('/requests');
  }

  async askKnowledge(query: string, language: string = 'Hindi') {
    return this.request<{ success: boolean; answer: { title: string; body: string; spokenText?: string } }>('/knowledge/ask', {
      method: 'POST',
      body: JSON.stringify({ query, language })
    });
  }

  async getActivities() {
    return this.request<{ success: boolean; activities: any[] }>('/activities');
  }
}

export const api = new ApiService();
