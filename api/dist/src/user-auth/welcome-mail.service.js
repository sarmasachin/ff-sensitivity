"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WelcomeMailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WelcomeMailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ops_smtp_mailer_1 = require("../common/mail/ops-smtp.mailer");
const welcome_email_1 = require("./welcome-email");
let WelcomeMailService = WelcomeMailService_1 = class WelcomeMailService {
    log = new common_1.Logger(WelcomeMailService_1.name);
    smtp;
    constructor(config) {
        this.smtp = new ops_smtp_mailer_1.OpsSmtpMailer(config);
    }
    async sendWelcome(input) {
        const to = input.to.trim();
        if (!to)
            return false;
        const content = (0, welcome_email_1.welcomeEmail)({
            displayName: input.displayName,
            returning: input.returning,
        });
        try {
            await this.smtp.send({ to, ...content });
            return true;
        }
        catch (err) {
            this.log.warn(`Welcome mail failed for ${to}: ${err instanceof Error ? err.message : String(err)}`);
            return false;
        }
    }
};
exports.WelcomeMailService = WelcomeMailService;
exports.WelcomeMailService = WelcomeMailService = WelcomeMailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WelcomeMailService);
//# sourceMappingURL=welcome-mail.service.js.map