import webpush from 'npm:web-push@3.6.7';
import { corsHeaders } from '../_shared/cors.ts';
import { createServiceRoleClient } from '../_shared/supabase.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await request.json();
    const supabase = createServiceRoleClient();

    const {
      type,
      teamId,
      eventId,
      actorId,
      recipientUserIds,
      sourceId,
      sourceTable,
      linkPath,
      title,
      body,
    } = payload;

    let recipients: string[] = recipientUserIds || [];

    if (!recipients.length && type === 'announcement' && teamId) {
      const { data } = await supabase.from('team_members').select('user_id').eq('team_id', teamId);
      recipients = (data || []).map((row) => row.user_id);
    }

    if (!recipients.length && type === 'comment' && eventId) {
      const [comments, rsvps, volunteers, eventRow] = await Promise.all([
        supabase.from('comments').select('created_by').eq('event_id', eventId),
        supabase.from('event_rsvps').select('user_id').eq('event_id', eventId),
        supabase.from('volunteer_slots').select('assigned_to').eq('event_id', eventId).not('assigned_to', 'is', null),
        supabase.from('events').select('team_id').eq('id', eventId).maybeSingle(),
      ]);

      const teamIdForEvent = eventRow.data?.team_id;
      let coachIds: string[] = [];
      if (teamIdForEvent) {
        const { data: teamCoaches } = await supabase
          .from('team_members')
          .select('user_id')
          .eq('team_id', teamIdForEvent)
          .in('role', ['coach', 'assistant']);
        coachIds = (teamCoaches || []).map((row) => row.user_id);
      }

      recipients = [
        ...(comments.data || []).map((row) => row.created_by).filter(Boolean),
        ...(rsvps.data || []).map((row) => row.user_id).filter(Boolean),
        ...(volunteers.data || []).map((row) => row.assigned_to).filter(Boolean),
        ...coachIds,
      ];
    }

    if (!recipients.length && type === 'rsvp_update' && eventId) {
      const { data: event } = await supabase.from('events').select('team_id').eq('id', eventId).maybeSingle();
      if (event?.team_id) {
        const { data } = await supabase
          .from('team_members')
          .select('user_id')
          .eq('team_id', event.team_id)
          .in('role', ['coach', 'assistant']);
        recipients = (data || []).map((row) => row.user_id);
      }
    }

    recipients = [...new Set(recipients.filter(Boolean))].filter((id) => id !== actorId);
    if (!recipients.length) {
      return new Response(JSON.stringify({ inserted: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: preferences } = await supabase
      .from('notification_preferences')
      .select('*')
      .in('user_id', recipients);

    const preferenceByUser = Object.fromEntries((preferences || []).map((item) => [item.user_id, item]));
    const columnByType: Record<string, string> = {
      announcement: 'announcement_enabled',
      comment: 'comment_enabled',
      event_reminder: 'event_reminder_enabled',
      volunteer_reminder: 'volunteer_reminder_enabled',
      rsvp_update: 'rsvp_update_enabled',
      billing: 'billing_enabled',
    };

    const filteredRecipients = recipients.filter((userId) => {
      const prefs = preferenceByUser[userId];
      if (!prefs) return true;
      const typeColumn = columnByType[type] as keyof typeof prefs | undefined;
      return prefs.in_app_enabled && (!typeColumn || prefs[typeColumn]);
    });

    if (!filteredRecipients.length) {
      return new Response(JSON.stringify({ inserted: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const rows = filteredRecipients.map((userId) => ({
      user_id: userId,
      team_id: teamId || null,
      type,
      title,
      body,
      link_path: linkPath || null,
      source_table: sourceTable || null,
      source_id: sourceId || null,
    }));

    await supabase.from('notifications').insert(rows);

    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');
    const vapidSubject = Deno.env.get('VAPID_SUBJECT');

    if (vapidPublicKey && vapidPrivateKey && vapidSubject) {
      webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

      const pushEnabledRecipients = filteredRecipients.filter((userId) => {
        const prefs = preferenceByUser[userId];
        return prefs ? prefs.push_enabled : true;
      });

      if (pushEnabledRecipients.length > 0) {
        const { data: subscriptions } = await supabase
          .from('push_subscriptions')
          .select('*')
          .in('user_id', pushEnabledRecipients);

        await Promise.all(
          (subscriptions || []).map(async (subscription) => {
            try {
              await webpush.sendNotification(
                {
                  endpoint: subscription.endpoint,
                  keys: {
                    p256dh: subscription.p256dh,
                    auth: subscription.auth,
                  },
                },
                JSON.stringify({ title, body, linkPath: linkPath || '/notifications' })
              );
            } catch {
              await supabase.from('push_subscriptions').delete().eq('id', subscription.id);
            }
          })
        );
      }
    }

    return new Response(JSON.stringify({ inserted: rows.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
