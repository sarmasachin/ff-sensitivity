import { Module } from '@nestjs/common';
import { UserProfileController } from './user-profile.controller';
import { UserProfileService } from './user-profile.service';
import { AccountDeletedMailService } from './account-deleted-mail.service';

@Module({
  controllers: [UserProfileController],
  providers: [UserProfileService, AccountDeletedMailService],
})
export class UserProfileModule {}
