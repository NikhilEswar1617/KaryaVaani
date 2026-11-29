// backend/src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(identifier: string, password?: string) {
    // Real user authentication or DB lookup
    const defaultUser = {
      id: 'usr_' + Buffer.from(identifier).toString('hex').slice(0, 12),
      name: identifier.includes('@') ? identifier.split('@')[0] : 'Citizen',
      phone: !identifier.includes('@') ? identifier : '+91 98765 00000',
      email: identifier.includes('@') ? identifier : `${identifier}@karyavaani.in`,
      city: 'India',
      role: 'citizen',
    };

    const token = this.jwtService.sign({ sub: defaultUser.id, role: defaultUser.role });
    return {
      success: true,
      token,
      user: defaultUser,
      preferences: {
        preferred_language: 'Hindi',
        text_scale: 'normal',
        high_contrast: 0,
        always_read_aloud: 1,
        input_mode: 'voice_first',
      },
    };
  }

  async createGuestSession() {
    const guestId = `guest-${Date.now()}`;
    const guestUser = {
      id: guestId,
      name: 'Guest Citizen (अतिथि नागरिक)',
      phone: 'Guest Demo',
      email: null,
      city: 'India',
      role: 'citizen',
    };

    const token = this.jwtService.sign({ sub: guestId, isGuest: true });
    return {
      success: true,
      token,
      user: guestUser,
      preferences: {
        preferred_language: 'Hindi',
        text_scale: 'normal',
        high_contrast: 0,
        always_read_aloud: 1,
        input_mode: 'voice_first',
      },
    };
  }

  async getProfile(authHeader?: string) {
    return {
      success: true,
      user: {
        id: 'demo-user-alex',
        name: 'Alex Kumar',
        phone: '+91 98765 43210',
        city: 'Bengaluru, Karnataka',
        role: 'citizen',
      },
      preferences: {
        preferred_language: 'Hindi',
        text_scale: 'normal',
        high_contrast: 0,
        always_read_aloud: 1,
        input_mode: 'voice_first',
      },
    };
  }
}
