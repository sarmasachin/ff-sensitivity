import { ConfigService } from '@nestjs/config';
export declare class AccountDeletedMailService {
    private readonly log;
    private readonly smtp;
    constructor(config: ConfigService);
    sendConfirmation(input: {
        to: string;
        displayName: string;
    }): Promise<boolean>;
}
