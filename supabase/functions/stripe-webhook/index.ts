import Stripe from 'npm:stripe@18.1.1';
import { corsHeaders } from '../_shared/cors.ts';
import { createServiceRoleClient } from '../_shared/supabase.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    if (!stripeKey || !stripeWebhookSecret) {
      throw new Error('Stripe webhook configuration is missing.');
    }

    const stripe = new Stripe(stripeKey);
    const signature = request.headers.get('stripe-signature');
    if (!signature) throw new Error('Missing Stripe signature.');

    const body = await request.text();
    const event = await stripe.webhooks.constructEventAsync(body, signature, stripeWebhookSecret);

    const supabase = createServiceRoleClient();
    const teamId = event.data.object.metadata?.teamId || null;

    await supabase.from('billing_events').upsert({
      team_id: teamId,
      stripe_event_id: event.id,
      type: event.type,
      payload: event as unknown as Record<string, unknown>,
    });

    if (teamId && event.type.startsWith('customer.subscription')) {
      const subscription = event.data.object as Stripe.Subscription;
      await supabase.from('subscriptions').upsert({
        team_id: teamId,
        stripe_customer_id: String(subscription.customer),
        stripe_subscription_id: subscription.id,
        status: subscription.status === 'trialing' ? 'trialing' : subscription.status === 'active' ? 'active' : subscription.status === 'past_due' ? 'past_due' : subscription.status === 'canceled' ? 'canceled' : 'incomplete',
        trial_ends_at: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
        current_period_end: new Date(subscription.items.data[0]?.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        updated_at: new Date().toISOString(),
      });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
