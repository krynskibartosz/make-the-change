export const notificationKeys = [
  'email', 'push', 'monthly_report', 'project_updates', 'product_updates',
  'leaderboard', 'marketing', 'academy',
] as const

export type NotificationKey = (typeof notificationKeys)[number]
export type NotificationPreferences = Record<NotificationKey, boolean>

export function isNotificationKey(value: unknown): value is NotificationKey {
  return typeof value === 'string' && notificationKeys.some((key) => key === value)
}
