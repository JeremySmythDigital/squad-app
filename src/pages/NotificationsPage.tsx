import { NotificationCenter } from '../components/notifications/NotificationCenter';

export function NotificationsPage() {
  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="text-2xl font-display font-bold text-text">Notifications</h1>
          <p className="text-sm text-gray-700 dark:text-gray-300">Catch up on announcements, reminders, and team activity.</p>
        </div>
        <NotificationCenter />
      </div>
    </div>
  );
}
