/** Pure gate: welcome mail only on first signup or rejoin after self-delete. */
export function welcomeMailPlan(
  existing:
    | {
        dataDeletedAt: Date | null;
        googleBanned: boolean;
      }
    | null
    | undefined,
): { send: boolean; returning: boolean } {
  if (!existing) {
    return { send: true, returning: false };
  }
  const rejoining = !!existing.dataDeletedAt && !existing.googleBanned;
  if (rejoining) {
    return { send: true, returning: true };
  }
  return { send: false, returning: false };
}
