import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpsSmtpMailer } from '../common/mail/ops-smtp.mailer';
import {
  communityApprovedEmail,
  communityRejectedEmail,
} from './community-moderation-email';

@Injectable()
export class CommunityModerationMailService {
  private readonly log = new Logger(CommunityModerationMailService.name);
  private readonly smtp: OpsSmtpMailer;

  constructor(config: ConfigService) {
    this.smtp = new OpsSmtpMailer(config);
  }

  /** Soft-fail: moderation must not roll back if SMTP is down. */
  async sendApproved(input: {
    to: string;
    displayName: string;
    playerName: string;
    featured?: boolean;
  }): Promise<boolean> {
    const content = communityApprovedEmail(input);
    return this.deliver(input.to, content);
  }

  async sendRejected(input: {
    to: string;
    displayName: string;
    playerName: string;
    note: string;
  }): Promise<boolean> {
    const content = communityRejectedEmail(input);
    return this.deliver(input.to, content);
  }

  private async deliver(
    to: string,
    content: { subject: string; text: string; html: string },
  ): Promise<boolean> {
    try {
      await this.smtp.send({ to, ...content });
      return true;
    } catch (err) {
      this.log.warn(
        `Community moderation mail failed for ${to}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return false;
    }
  }
}
