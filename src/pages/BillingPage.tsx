import { useTeam } from '../hooks/useTeam';
import { useBillingStatus } from '../hooks/useBilling';
import { Badge, Card } from '../components/ui';

export function BillingPage() {
  const { currentTeam } = useTeam();
  const { data: subscription } = useBillingStatus(currentTeam?.id || '');

  if (!currentTeam) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-3xl text-center text-gray-600 dark:text-gray-400">Join a team to manage billing.</div>
      </div>
    );
  }

  const billingConfigured = Boolean(import.meta.env.VITE_STRIPE_PUBLIC_KEY) &&
    import.meta.env.VITE_STRIPE_PUBLIC_KEY !== 'pk_test_your-stripe-key';

  return (
    <div className="min-h-screen bg-background p-6 pb-24">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-text">Billing</h1>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Billing is intentionally dormant during playtesting. Team access is not gated.
          </p>
        </div>

        <Card>
          <div className="space-y-4 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-medium text-text">{currentTeam.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {subscription?.trial_ends_at
                    ? `Playtest trial window ends ${new Date(subscription.trial_ends_at).toLocaleDateString('en-US')}`
                    : 'Billing is not active for this team yet.'}
                </p>
              </div>
              <Badge variant="neutral">
                {billingConfigured ? subscription?.status || 'trialing' : 'playtest'}
              </Badge>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700 dark:text-gray-300">
              Use this build to validate the product with real teams first. Payment collection will be turned on later,
              after playtesting and platform decisions are finalized.
            </div>

            <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-600 dark:text-gray-400">
              Planned for later:
              <div className="mt-2">Season pricing, checkout, renewal reminders, and billing portal access.</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
