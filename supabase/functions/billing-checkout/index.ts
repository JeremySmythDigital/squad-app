import Stripe from 'npm:stripe@18.1.1';
import { corsHeaders } from '../_shared/cors.ts';
import { createServiceRoleClient } from '../_shared/supabase.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { teamId, origin } = await request.json();
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!stripeKey) {
      return new Response(JSON.stringify({ url: `${origin}/payment-success` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const stripe = new Stripe(stripeKey);
    const supabase = createServiceRoleClient();
    const { data: team } = await supabase.from('teams').select('id, name').eq('id', teamId).maybeSingle();
    if (!team) throw new Error('Team not found.');

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      success_url: `${origin}/payment-success`,
      cancel_url: `${origin}/settings/billing`,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: 2000,
            recurring: { interval: 'year' },
            product_data: { name: `${team.name} season subscription` },
          },
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 7,
        metadata: { teamId: team.id },
      },
      metadata: { teamId: team.id },
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
