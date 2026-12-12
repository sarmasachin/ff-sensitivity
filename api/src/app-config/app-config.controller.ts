import { Controller, Get, Header, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { openAppBridgeHtml } from '../common/mail/mail-app-links';
import { AppConfigService } from './app-config.service';

// --- Start: App remote config live wire (Sachin) ---
@Controller('api/v1/app')
export class AppConfigController {
  constructor(private readonly appConfig: AppConfigService) {}

  @Get('config')
  @Throttle({ default: { limit: 90, ttl: 60_000 } })
  live() {
    return this.appConfig.publicLive();
  }

  /** Email Open App CTA — https bridge (Gmail blocks intent: links). */
  @Get('open')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  openApp(@Res() res: Response) {
    res.type('html').send(openAppBridgeHtml());
  }
}
// --- End: App remote config live wire (Sachin) ---
