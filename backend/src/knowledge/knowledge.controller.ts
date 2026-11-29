// backend/src/knowledge/knowledge.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';

@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Post('ask')
  async ask(@Body() body: { query: string; language?: string }) {
    return this.knowledgeService.ask(body.query, body.language);
  }
}
