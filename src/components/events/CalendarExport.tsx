import { useState } from 'react';
import { useEvents } from '../../hooks/useEvents';
import { useCalendarSubscription } from '../../hooks/useCalendarSubscription';
import { useTeam } from '../../hooks/useTeam';
import { useToastActions } from '../../hooks/useToastActions';
import { downloadICalFile } from '../../utils/icalGenerator';
import { Button } from '../ui';
import { CalendarSubscriptionCard } from './CalendarSubscriptionCard';

interface CalendarExportProps {
  onClose?: () => void;
}

export function CalendarExport({ onClose }: CalendarExportProps) {
  const { currentTeam } = useTeam();
  const { data: events } = useEvents(currentTeam?.id || '');
  const subscription = useCalendarSubscription(currentTeam);
  const toast = useToastActions();
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = async () => {
    if (!currentTeam || !events || events.length === 0) {
      toast.error('No events to export');
      return;
    }

    setIsExporting(true);
    try {
      downloadICalFile(
        events.map((e) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          location: e.location,
          start_time: e.start_time,
          end_time: e.end_time,
          type: e.type,
        })),
        currentTeam.name
      );
      toast.success('Calendar file downloaded');
    } catch {
      toast.error('Failed to export calendar');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!subscription) return;
    try {
      await navigator.clipboard.writeText(subscription.httpsUrl);
      toast.success('Calendar URL copied to clipboard');
    } catch {
      toast.error('Failed to copy URL');
    }
  };

  const eventCount = events?.length || 0;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-text mb-2">Export Calendar</h3>
        <p className="text-gray-600 text-sm">
          {eventCount} event{eventCount !== 1 ? 's' : ''} ready to export
        </p>
      </div>

      <div className="space-y-3">
        <Button
          className="w-full"
          onClick={handleDownload}
          isLoading={isExporting}
          disabled={eventCount === 0}
        >
          Download .ics File
        </Button>

        <p className="text-xs text-gray-500 text-center">
          Download and open to add to your calendar app, or import manually.
        </p>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="font-medium text-text">Subscription URL</h4>
          {subscription && (
            <Button variant="outline" size="sm" onClick={handleCopyUrl}>
              Copy
            </Button>
          )}
        </div>
        <CalendarSubscriptionCard />
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-text mb-2">How to use</h4>
        <ul className="text-sm text-gray-600 space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-primary">1.</span>
            <span>Download the .ics file or copy the subscription URL</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">2.</span>
            <span>Open your calendar app (Google Calendar, Apple Calendar, Outlook)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">3.</span>
            <span>Import the file or add the URL as a new calendar subscription</span>
          </li>
        </ul>
      </div>

      {onClose && (
        <Button variant="outline" className="w-full" onClick={onClose}>
          Close
        </Button>
      )}
    </div>
  );
}
