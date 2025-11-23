const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api';

const notificationUrl =
  process.env.NEXT_PUBLIC_NOTIFICATION_URL ??
  'http://localhost:8000/api/notifications/stream';

export const ENV = {
  API_BASE_URL: apiBaseUrl.replace(/\/$/, ''),
  NOTIFICATION_URL: notificationUrl,
};
