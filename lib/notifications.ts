import { Document } from '../types/document';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export type ExpiryStatus = 'expired' | 'soon' | 'ok' | 'none';

export const getExpiryStatus = (expiryDateStr: string): ExpiryStatus => {
  if (!expiryDateStr) return 'none';
  const expiry = new Date(expiryDateStr);
  if (isNaN(expiry.getTime())) return 'none';

  const daysLeft = (expiry.getTime() - Date.now()) / MS_PER_DAY;

  if (daysLeft < 0) return 'expired';
  if (daysLeft <= 30) return 'soon';
  return 'ok';
};

export const getDaysUntilExpiry = (expiryDateStr: string): number | null => {
  if (!expiryDateStr) return null;
  const expiry = new Date(expiryDateStr);
  if (isNaN(expiry.getTime())) return null;
  return Math.ceil((expiry.getTime() - Date.now()) / MS_PER_DAY);
};

export const getExpiryAlerts = (documents: Document[]) => {
  return documents.filter((doc) => {
    const status = getExpiryStatus(doc.expiry_date);
    return status === 'expired' || status === 'soon';
  });
};
