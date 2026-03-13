import { corsHeaders } from '../_shared/cors.ts';
import { createServiceRoleClient } from '../_shared/supabase.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createServiceRoleClient();
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const in72Hours = new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString();

    const { data: upcomingEvents } = await supabase
      .from('events')
      .select('id, title, team_id, start_time')
      .gte('start_time', now.toISOString())
      .lte('start_time', in24Hours);

    for (const event of upcomingEvents || []) {
      const { data: members } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', event.team_id);

      const recipients = (members || []).map((member) => member.user_id);
      if (recipients.length) {
        await supabase.functions.invoke('notification-dispatcher', {
          body: {
            type: 'event_reminder',
            teamId: event.team_id,
            eventId: event.id,
            recipientUserIds: recipients,
            sourceId: event.id,
            sourceTable: 'events',
            linkPath: `/events/${event.id}`,
            title: `Upcoming: ${event.title}`,
            body: 'This event is coming up in the next 24 hours.',
          },
        });
      }
    }

    const { data: volunteerSlots } = await supabase
      .from('volunteer_slots')
      .select('id, role, assigned_to, event_id, events!inner(start_time)')
      .not('assigned_to', 'is', null)
      .gte('events.start_time', now.toISOString())
      .lte('events.start_time', in72Hours);

    for (const slot of volunteerSlots || []) {
      await supabase.functions.invoke('notification-dispatcher', {
        body: {
          type: 'volunteer_reminder',
          eventId: slot.event_id,
          recipientUserIds: [slot.assigned_to],
          sourceId: slot.id,
          sourceTable: 'volunteer_slots',
          linkPath: `/events/${slot.event_id}`,
          title: `Volunteer reminder: ${slot.role}`,
          body: 'You have an upcoming team volunteer duty.',
        },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
