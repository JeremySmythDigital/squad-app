import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../../hooks/useNotifications';
import { Button, Card } from '../ui';

export function NotificationCenter() {
  const { user } = useAuth();
  const { data: notifications = [], isLoading } = useNotifications(user?.id);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  if (isLoading) {
    return <div className="text-center text-gray-600 dark:text-gray-400">Loading notifications...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {notifications.filter((item) => !item.read_at).length} unread
        </p>
        {user && notifications.some((item) => !item.read_at) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllRead.mutate(user.id)}
            isLoading={markAllRead.isPending}
          >
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <div className="p-8 text-center text-gray-600 dark:text-gray-400">
            No notifications yet.
          </div>
        </Card>
      ) : (
        notifications.map((notification) => (
          <Card key={notification.id} className={notification.read_at ? '' : 'border-primary/40'}>
            <div className="p-4">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-text">{notification.title}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{notification.body}</p>
                </div>
                {!notification.read_at && (
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                )}
              </div>
              <div className="flex items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-400">
                <span>
                  {new Date(notification.created_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
                <div className="flex items-center gap-2">
                  {notification.link_path && (
                    <Link
                      to={notification.link_path}
                      onClick={() => {
                        if (!notification.read_at) {
                          markRead.mutate(notification.id);
                        }
                      }}
                      className="text-primary hover:underline"
                    >
                      Open
                    </Link>
                  )}
                  {!notification.read_at && (
                    <button
                      type="button"
                      onClick={() => markRead.mutate(notification.id)}
                      className="text-gray-500 hover:text-text"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
