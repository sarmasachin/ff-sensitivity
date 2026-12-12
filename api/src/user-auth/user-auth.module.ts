import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AnalyticsModule } from '../analytics/analytics.module';
import { AppConfigModule } from '../app-config/app-config.module';
import { UserAuthController } from './user-auth.controller';
import { UserAuthService } from './user-auth.service';
import { UserJwtStrategy } from './user-jwt.strategy';
import { WelcomeMailService } from './welcome-mail.service';

// --- Start: Redeem live wire (Sachin) ---
@Module({
  imports: [
    PassportModule,
    AnalyticsModule,
    AppConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_USER_SECRET'),
      }),
    }),
  ],
  controllers: [UserAuthController],
  providers: [UserAuthService, UserJwtStrategy, WelcomeMailService],
  exports: [UserAuthService],
})
export class UserAuthModule {}
// --- End: Redeem live wire (Sachin) ---
