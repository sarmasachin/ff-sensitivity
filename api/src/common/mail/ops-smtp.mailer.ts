import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

/**
 * Shared SMTP transport for Ops outbound mail.
 * Existing LoginOtp / StaffInvite services keep their own mailers unchanged.
 */
export class OpsSmtpMailer {
  private transporter?: Transporter;

  constructor(private readonly config: ConfigService) {}

  async send(input: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }) {
    const fromEmail = this.config.getOrThrow<string>('SMTP_FROM_EMAIL');
    const fromName =
      this.config.get<string>('SMTP_FROM_NAME') ?? 'FF Sensitivity Ops';
    await this.mailer().sendMail({
      from: { name: fromName, address: fromEmail },
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  }

  private mailer() {
    if (this.transporter) return this.transporter;
    const port = Number(this.config.get<string>('SMTP_PORT') ?? 465);
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('SMTP_HOST') ?? 'smtp.hostinger.com',
      port,
      secure: port === 465,
      auth: {
        user: this.config.getOrThrow<string>('SMTP_USER'),
        pass: this.config.getOrThrow<string>('SMTP_PASSWORD'),
      },
    });
    return this.transporter;
  }
}
