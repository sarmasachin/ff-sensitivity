import { ConfigService } from '@nestjs/config';
export declare class CommunityModerationMailService {
    private readonly log;
    private readonly smtp;
    constructor(config: ConfigService);
    sendApproved(input: {
        to: string;
        displayName: string;
        playerName: string;
        featured?: boolean;
    }): Promise<boolean>;
    sendRejected(input: {
        to: string;
        displayName: string;
        playerName: string;
        note: string;
    }): Promise<boolean>;
    private deliver;
}
