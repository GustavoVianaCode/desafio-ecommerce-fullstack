import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      service: 'EShop API',
      timestamp: new Date().toISOString(),
    };
  }
}
