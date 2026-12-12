import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpsSmtpMailer } from '../common/mail/ops-smtp.mailer';
import { welcomeEmail } from './welcome-email';

@Injectable()
export class WelcomeMailService {
  private readonly log = new Logger(WelcomeMailService.name);
  private readonly smtp: OpsSmtpMailer;

  constructor(config: ConfigService) {
    this.smtp = new OpsSmtpMailer(config);
  }

  /** Soft-fail: login must succeed even if SMTP is down. */
  async sendWelcome(input: {
    to: string;
    displayName: string;
    returning?: boolean;
  }): Promise<boolean> {
    const to = input.to.trim();
    if (!to) return false;
    const content = welcomeEmail({
      displayName: input.displayName,
      returning: input.returning,
    });
    try {
      await this.smtp.send({ to, ...content });
      return true;
    } catch (err) {
      this.log.warn(
        `Welcome mail failed for ${to}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return false;
    }
  }
}
