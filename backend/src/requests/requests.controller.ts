// backend/src/requests/requests.controller.ts
import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { RequestsService } from './requests.service';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  async create(@Body() body: any) {
    return this.requestsService.createRequest(body);
  }

  @Post(':id/confirm')
  async confirm(
    @Param('id') id: string,
    @Body() body: { readAloudConfirmed?: boolean },
  ) {
    return this.requestsService.confirmRequest(id, body.readAloudConfirmed ?? true);
  }

  @Get(':id/status')
  async status(@Param('id') id: string) {
    return this.requestsService.getStatus(id);
  }
}
