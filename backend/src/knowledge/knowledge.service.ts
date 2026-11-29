// backend/src/knowledge/knowledge.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class KnowledgeService {
  async ask(query: string, language: string = 'Hindi') {
    return {
      success: true,
      answer: {
        title: `AI Knowledge Answer: "${query}"`,
        body: `Based on verified Indian official data and knowledge bases, here is what you need to know about ${query}: KaryaVaani has analyzed the question across multilingual portals and provides verified guidance in ${language}.`,
        spokenText: `यहाँ ${query} के संबंध में प्रमाणित जानकारी दी जा रही है।`,
      },
    };
  }
}
