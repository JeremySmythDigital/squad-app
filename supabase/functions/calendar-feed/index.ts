import { corsHeaders } from '../_shared/cors.ts';
import { createServiceRoleClient } from '../_shared/supabase.ts';

function escapeICalText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function formatDate(dateValue: string) {
  return new Date(dateValue).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const token = new URL(request.url).searchParams.get('token');
    if (!token) {
      return new Response('Missing token', { status: 400, headers: corsHeaders });
    }

    const supabase = createServiceRoleClient();
    const { data: team } = await supabase
      .from('teams')
      .select('id, name')
      .eq('calendar_feed_token', token)
      .maybeSingle();

    if (!team) {
      return new Response('Not found', { status: 404, headers: corsHeaders });
    }

    const { data: events } = await supabase
      .from('events')
      .select('*')
      .eq('team_id', team.id)
      .order('start_time', { ascending: true });

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Squad//Team Calendar//EN',
      `X-WR-CALNAME:${escapeICalText(team.name)}`,
    ];

    for (const event of events || []) {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${event.id}@squad.app`);
      lines.push(`DTSTAMP:${formatDate(event.created_at || event.start_time)}`);
      lines.push(`DTSTART:${formatDate(event.start_time)}`);
      if (event.end_time) {
        lines.push(`DTEND:${formatDate(event.end_time)}`);
      }
      lines.push(`SUMMARY:${escapeICalText(event.title)}`);
      if (event.description || event.notes) {
        lines.push(`DESCRIPTION:${escapeICalText([event.description, event.notes].filter(Boolean).join('\n\n'))}`);
      }
      if (event.location) {
        lines.push(`LOCATION:${escapeICalText(event.location)}`);
      }
      lines.push('STATUS:CONFIRMED');
      lines.push('END:VEVENT');
    }

    lines.push('END:VCALENDAR');

    return new Response(lines.join('\r\n'), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/calendar; charset=utf-8',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
