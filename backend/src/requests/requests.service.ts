// backend/src/requests/requests.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRequest(payload: any) {
    const trackingNumber = `BLR-${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      success: true,
      request: {
        id: `req-${Date.now()}`,
        tracking_number: trackingNumber,
        title: payload.title || 'Streetlight Repair Complaint',
        category_slug: payload.category || 'civic',
        current_stage: 1,
        status: 'submitted',
        created_at: new Date().toISOString(),
      },
    };
  }

  async confirmRequest(id: string, readAloudConfirmed: boolean) {
    return {
      success: true,
      request: {
        id,
        current_stage: 2,
        status: 'verified',
      },
      confirmation: {
        read_aloud_confirmed: readAloudConfirmed,
        explicit_consent_given: true,
        confirmed_at: new Date().toISOString(),
      },
    };
  }

  async getStatus(id: string) {
    return {
      success: true,
      request: {
        id,
        tracking_number: 'BLR-9812',
        title: 'Streetlight Repair Complaint',
        current_stage: 2,
        status: 'in_progress',
      },
      stages: [
        { stage_number: 1, stage_name: 'Request Submitted', status: 'completed', note: 'Complaint ticket created' },
        { stage_number: 2, stage_name: 'AI Voice Verified', status: 'current', note: 'Audio confirmation verified' },
        { stage_number: 3, stage_name: 'Department Assigned', status: 'pending', note: 'Assigned to Ward Engineer' },
        { stage_number: 4, stage_name: 'Issue Resolved', status: 'pending', note: 'Resolution certificate' },
      ],
    };
  }
}
