import { Link } from 'react-router-dom';
import { BillingStatusCard } from '../components/billing/BillingStatusCard';
import { Button, Card, CardTitle } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useNotifications, useNotificationPreferences, useSavePushSubscription, useUpdateNotificationPreferences } from '../hooks/useNotifications';
import { useTeam } from '../hooks/useTeam';
import { useToastActions } from '../hooks/useToastActions';
import { registerPushSubscription } from '../utils/push';

export function SettingsPage() {
  const { currentTeam, isLoading } = useTeam();
  const { user } = useAuth();
  const toast = useToastActions();
  const { data: preferences } = useNotificationPreferences(user?.id);
  const { data: notifications = [] } = useNotifications(user?.id);
  const updatePreferences = useUpdateNotificationPreferences(user?.id);
  const savePushSubscription = useSavePushSubscription();

  if (isLoading || !currentTeam || !user) {
    return (
      <div className="min-h-screen bg-background p-6">
        <h1 className="text-2xl font-display font-bold text-text mb-6">Settings</h1>
        <div className="text-center text-gray-500 mt-8">Loading settings...</div>
      </div>
    );
  }

  const togglePreference = async (field: Parameters<typeof updatePreferences.mutate>[0] extends infer T ? keyof T : never) => {
    if (!preferences) return;
    updatePreferences.mutate({
      [field]: !preferences[field as keyof typeof preferences],
    });
  };

  const handleEnablePush = async () => {
    try {
      const subscription = await registerPushSubscription();
      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error('Push subscription keys were missing.');
      }

      await savePushSubscription.mutateAsync({
        user_id: user.id,
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        user_agent: navigator.userAgent,
      });
      toast.success('Push notifications enabled');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to enable push notifications.');
    }
  };

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-text">Settings</h1>
          <p className="text-gray-600 text-sm">Manage team, alerts, and account access.</p>
        </div>

        <Card>
          <CardTitle className="p-4 pb-2">Team</CardTitle>
          <div className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Team name</p>
                <p className="font-medium text-text">{currentTeam.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Invite code</p>
                <p className="font-mono font-medium text-text">{currentTeam.invite_code || '------'}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/practice-plans">
                <Button variant="outline">Practice Plans</Button>
              </Link>
              <Link to="/settings/billing">
                <Button variant="outline">Billing Notes</Button>
              </Link>
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle className="p-4 pb-2">Notifications</CardTitle>
          <div className="space-y-4 p-4">
            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
              <div>
                <p className="font-medium text-text">Push notifications</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Enable browser push for reminders and team updates.</p>
              </div>
              <Button size="sm" onClick={handleEnablePush} isLoading={savePushSubscription.isPending}>
                Enable Push
              </Button>
            </div>

            {[
              ['in_app_enabled', 'In-app notifications', 'Keep a notification center inside Squad.'],
              ['announcement_enabled', 'Announcements', 'Receive alerts when coaches post announcements.'],
              ['comment_enabled', 'Event comments', 'Get notified when event threads update.'],
              ['event_reminder_enabled', 'Event reminders', 'Remind me about upcoming practices and games.'],
              ['volunteer_reminder_enabled', 'Volunteer reminders', 'Remind me about assigned volunteer duties.'],
              ['rsvp_update_enabled', 'Coach RSVP updates', 'Notify coaches when RSVP status changes.'],
              ['billing_enabled', 'Billing', 'Show billing-related notifications for team admins.'],
            ].map(([field, label, description]) => (
              <div key={field} className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                <div>
                  <p className="font-medium text-text">{label}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePreference(field as never)}
                  className={`relative inline-flex h-6 w-11 rounded-full ${
                    preferences?.[field as keyof typeof preferences] ? 'bg-primary' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                      preferences?.[field as keyof typeof preferences] ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            ))}

            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700 dark:text-gray-300">
              You currently have {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}.
              <Link to="/notifications" className="ml-2 text-primary hover:underline">
                Open notification center
              </Link>
            </div>
          </div>
        </Card>

        <BillingStatusCard />
      </div>
    </div>
  );
}
