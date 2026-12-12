import { ConfigService } from '@nestjs/config';
export declare class WelcomeMailService {
    private readonly log;
    private readonly smtp;
    constructor(config: ConfigService);
    sendWelcome(input: {
        to: string;
        displayName: string;
        returning?: boolean;
    }): Promise<boolean>;
}
