"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.welcomeMailPlan = welcomeMailPlan;
function welcomeMailPlan(existing) {
    if (!existing) {
        return { send: true, returning: false };
    }
    const rejoining = !!existing.dataDeletedAt && !existing.googleBanned;
    if (rejoining) {
        return { send: true, returning: true };
    }
    return { send: false, returning: false };
}
//# sourceMappingURL=welcome-once.js.map