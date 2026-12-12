import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpsSmtpMailer } from '../common/mail/ops-smtp.mailer';
import { accountDeletedEmail } from './account-deleted-email';

@Injectable()
export class AccountDeletedMailService {
  private readonly log = new Logger(AccountDeletedMailService.name);
  private readonly smtp: OpsSmtpMailer;

  constructor(config: ConfigService) {
    this.smtp = new OpsSmtpMailer(config);
  }

  /** Soft-fail: account wipe must not roll back if SMTP is down. */
  async sendConfirmation(input: {
    to: string;
    displayName: string;
  }): Promise<boolean> {
    const to = input.to.trim();
    if (!to) return false;
    const content = accountDeletedEmail({
      displayName: input.displayName,
      email: to,
    });
    try {
      await this.smtp.send({ to, ...content });
      return true;
    } catch (err) {
      this.log.warn(
        `Account-deleted mail failed for ${to}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return false;
    }
  }
}
