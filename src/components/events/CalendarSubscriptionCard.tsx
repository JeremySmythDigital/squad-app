import { useState } from 'react';
import { useCalendarSubscription } from '../../hooks/useCalendarSubscription';
import { useTeam } from '../../hooks/useTeam';
import { useToastActions } from '../../hooks/useToastActions';
import { Button, Card } from '../ui';

export function CalendarSubscriptionCard() {
  const { currentTeam } = useTeam();
  const subscription = useCalendarSubscription(currentTeam);
  const toast = useToastActions();
  const [copied, setCopied] = useState(false);

  if (!subscription) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(subscription.httpsUrl);
      setCopied(true);
      toast.success('Calendar subscription URL copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy calendar URL');
    }
  };

  return (
    <Card>
      <div className="p-4 space-y-4">
        <div>
          <p className="font-medium text-text">Live calendar subscription</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Subscribe once to keep future event updates synced in your calendar app.
          </p>
        </div>
        <input
          type="text"
          readOnly
          value={subscription.httpsUrl}
          className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-600"
        />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy URL'}
          </Button>
          <a
            href={subscription.webcalUrl}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Open in Calendar
          </a>
        </div>
        <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:text-gray-300">
          Google Calendar: add by URL. Apple Calendar and Outlook: open the `webcal://` link directly.
        </div>
      </div>
    </Card>
  );
}
