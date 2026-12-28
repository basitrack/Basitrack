// School admission number (function names kept from the original app)
export const isValidSaudiId = (id: string): boolean => /^[A-Za-z0-9/-]{1,20}$/.test((id || '').trim());

export const sanitizeSaudiId = (val: string): string => (val || '').replace(/[^A-Za-z0-9/-]/g, '').toUpperCase().slice(0, 20);
