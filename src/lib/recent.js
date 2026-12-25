// One storage key per account, so lists never mix
export const recentKey = (userId) => `recent-${userId ?? 'guest'}`