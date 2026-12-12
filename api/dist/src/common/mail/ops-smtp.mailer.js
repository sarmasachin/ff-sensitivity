"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpsSmtpMailer = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
class OpsSmtpMailer {
    config;
    transporter;
    constructor(config) {
        this.config = config;
    }
    async send(input) {
        const fromEmail = this.config.getOrThrow('SMTP_FROM_EMAIL');
        const fromName = this.config.get('SMTP_FROM_NAME') ?? 'FF Sensitivity Ops';
        await this.mailer().sendMail({
            from: { name: fromName, address: fromEmail },
            to: input.to,
            subject: input.subject,
            text: input.text,
            html: input.html,
        });
    }
    mailer() {
        if (this.transporter)
            return this.transporter;
        const port = Number(this.config.get('SMTP_PORT') ?? 465);
        this.transporter = nodemailer_1.default.createTransport({
            host: this.config.get('SMTP_HOST') ?? 'smtp.hostinger.com',
            port,
            secure: port === 465,
            auth: {
                user: this.config.getOrThrow('SMTP_USER'),
                pass: this.config.getOrThrow('SMTP_PASSWORD'),
            },
        });
        return this.transporter;
    }
}
exports.OpsSmtpMailer = OpsSmtpMailer;
//# sourceMappingURL=ops-smtp.mailer.js.map