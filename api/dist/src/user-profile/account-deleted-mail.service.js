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
var AccountDeletedMailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountDeletedMailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ops_smtp_mailer_1 = require("../common/mail/ops-smtp.mailer");
const account_deleted_email_1 = require("./account-deleted-email");
let AccountDeletedMailService = AccountDeletedMailService_1 = class AccountDeletedMailService {
    log = new common_1.Logger(AccountDeletedMailService_1.name);
    smtp;
    constructor(config) {
        this.smtp = new ops_smtp_mailer_1.OpsSmtpMailer(config);
    }
    async sendConfirmation(input) {
        const to = input.to.trim();
        if (!to)
            return false;
        const content = (0, account_deleted_email_1.accountDeletedEmail)({
            displayName: input.displayName,
            email: to,
        });
        try {
            await this.smtp.send({ to, ...content });
            return true;
        }
        catch (err) {
            this.log.warn(`Account-deleted mail failed for ${to}: ${err instanceof Error ? err.message : String(err)}`);
            return false;
        }
    }
};
exports.AccountDeletedMailService = AccountDeletedMailService;
exports.AccountDeletedMailService = AccountDeletedMailService = AccountDeletedMailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AccountDeletedMailService);
//# sourceMappingURL=account-deleted-mail.service.js.map