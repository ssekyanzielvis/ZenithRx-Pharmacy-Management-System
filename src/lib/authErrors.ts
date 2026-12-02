export const requiresEmailConfirmation = (authError: {code?: string; message?: string} | null): boolean => {
  if (!authError) return false;
  if (authError.code === 'email_not_confirmed') return true;
  return /email\s+(?:address\s+)?not\s+confirmed/i.test(authError.message || '');
};
