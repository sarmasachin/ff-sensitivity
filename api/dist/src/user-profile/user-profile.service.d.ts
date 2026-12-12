import { PrismaService } from '../prisma/prisma.service';
import { AccountDeletedMailService } from './account-deleted-mail.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class UserProfileService {
    private readonly prisma;
    private readonly deletedMail;
    constructor(prisma: PrismaService, deletedMail: AccountDeletedMailService);
    get(userId: string): Promise<{
        profile: {
            googleName: string;
            email: string;
            photoUrl: string | null;
            displayName: string;
            ffUid: string;
            playRole: string;
            region: string;
            notifyPush: boolean;
            coins: number;
            streakDays: number;
        };
    }>;
    update(userId: string, dto: UpdateProfileDto): Promise<{
        profile: {
            googleName: string;
            email: string;
            photoUrl: string | null;
            displayName: string;
            ffUid: string;
            playRole: string;
            region: string;
            notifyPush: boolean;
            coins: number;
            streakDays: number;
        };
    }>;
    deleteAccount(userId: string): Promise<{
        ok: true;
        mailSent?: undefined;
    } | {
        ok: true;
        mailSent: boolean;
    }>;
    private syncPush;
    private load;
    private toView;
}
