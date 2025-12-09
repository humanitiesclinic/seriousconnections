/**
 * Feature gating service - enforces limits by account category
 */

export type AccountCategory = 'FREE' | 'PREMIUM' | 'VERIFIED_PREMIUM';

export interface FeatureLimits {
  messagesPerMatchPerDay: number;
  profileViewsPerDay: number;
  searchPriority: number;
  adsFree: boolean;
  verifiedBadge: boolean;
}

const FEATURE_LIMITS: Record<AccountCategory, FeatureLimits> = {
  FREE: {
    messagesPerMatchPerDay: 1,
    profileViewsPerDay: 10,
    searchPriority: 0,
    adsFree: false,
    verifiedBadge: false,
  },
  PREMIUM: {
    messagesPerMatchPerDay: 999, // unlimited
    profileViewsPerDay: 50,
    searchPriority: 1,
    adsFree: true,
    verifiedBadge: false,
  },
  VERIFIED_PREMIUM: {
    messagesPerMatchPerDay: 999, // unlimited
    profileViewsPerDay: 50,
    searchPriority: 2,
    adsFree: true,
    verifiedBadge: true,
  },
};

export const getFeatureLimits = (category: AccountCategory): FeatureLimits => {
  return FEATURE_LIMITS[category] || FEATURE_LIMITS.FREE;
};

export const canSendMessage = (category: AccountCategory, messagesSentToday: number): boolean => {
  const limits = getFeatureLimits(category);
  return messagesSentToday < limits.messagesPerMatchPerDay;
};

export const canViewProfile = (category: AccountCategory, viewsToday: number): boolean => {
  const limits = getFeatureLimits(category);
  return viewsToday < limits.profileViewsPerDay;
};

export const getMessagesRemaining = (category: AccountCategory, messagesSentToday: number): number => {
  const limits = getFeatureLimits(category);
  return Math.max(0, limits.messagesPerMatchPerDay - messagesSentToday);
};

export const getViewsRemaining = (category: AccountCategory, viewsToday: number): number => {
  const limits = getFeatureLimits(category);
  return Math.max(0, limits.profileViewsPerDay - viewsToday);
};

