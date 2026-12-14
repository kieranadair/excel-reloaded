const blockedInitials = new Set(['ASS', 'CUM', 'DIC', 'FAG', 'FUC', 'FUK', 'JIZ', 'KKK', 'NIG', 'SEX', 'TIT', 'WTF']);
export function normalizeInitials(value: unknown): string | null {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value)) return null;
  const initials = value.toUpperCase();
  return /^[A-Z]{3}$/.test(initials) && !blockedInitials.has(initials) ? initials : null;
}
