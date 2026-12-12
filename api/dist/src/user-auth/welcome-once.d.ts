export declare function welcomeMailPlan(existing: {
    dataDeletedAt: Date | null;
    googleBanned: boolean;
} | null | undefined): {
    send: boolean;
    returning: boolean;
};
