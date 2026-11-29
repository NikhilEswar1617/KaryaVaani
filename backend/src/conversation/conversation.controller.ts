// backend/src/conversation/conversation.controller.ts
import { Controller, Post, Body, Param } from '@nestjs/common';
import { ConversationService } from './conversation.service';

@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  async start(@Body() body: { domain?: string; language?: string }) {
    return this.conversationService.startConversation('demo-user-alex', body.domain, body.language);
  }

  @Post(':id/messages')
  async message(
    @Param('id') id: string,
    @Body() body: { message: string; audioUrl?: string },
  ) {
    return this.conversationService.processMessage(id, body.message, body.audioUrl);
  }
}
