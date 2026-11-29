// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { AuthModule } from './auth/auth.module';
import { ConversationModule } from './conversation/conversation.module';
import { RequestsModule } from './requests/requests.module';
import { KnowledgeModule } from './knowledge/knowledge.module';

@Module({
  imports: [
    AuthModule,
    ConversationModule,
    RequestsModule,
    KnowledgeModule,
  ],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
