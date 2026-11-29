// backend/src/auth/auth.controller.ts
import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { identifier?: string; email?: string; phone?: string; password?: string }) {
    return this.authService.login(body.identifier || body.email || body.phone, body.password);
  }

  @Post('guest')
  async guest() {
    return this.authService.createGuestSession();
  }

  @Get('me')
  async me(@Request() req: any) {
    const authHeader = req.headers.authorization;
    return this.authService.getProfile(authHeader);
  }
}
