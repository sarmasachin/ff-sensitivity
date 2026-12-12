export declare function communityApprovedEmail(input: {
    displayName: string;
    playerName: string;
    featured?: boolean;
}): {
    subject: string;
    text: string;
    html: string;
};
export declare function communityRejectedEmail(input: {
    displayName: string;
    playerName: string;
    note: string;
}): {
    subject: string;
    text: string;
    html: string;
};
