import { ConfigService } from '@nestjs/config';
export declare class OpsSmtpMailer {
    private readonly config;
    private transporter?;
    constructor(config: ConfigService);
    send(input: {
        to: string;
        subject: string;
        text: string;
        html: string;
    }): Promise<void>;
    private mailer;
}
