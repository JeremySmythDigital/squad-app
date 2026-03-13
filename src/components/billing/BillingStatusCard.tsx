import { useNavigate } from 'react-router-dom';
import { useBillingStatus } from '../../hooks/useBilling';
import { useTeam } from '../../hooks/useTeam';
import { Badge, Button, Card } from '../ui';

export function BillingStatusCard() {
  const { currentTeam } = useTeam();
  const navigate = useNavigate();
  const { data: subscription } = useBillingStatus(currentTeam?.id || '');

  if (!currentTeam) return null;

  const status = subscription?.status || 'trialing';
  const trialEndsAt = subscription?.trial_ends_at
    ? new Date(subscription.trial_ends_at).toLocaleDateString('en-US')
    : null;

  return (
    <Card>
      <div className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-medium text-text">Billing</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {status === 'trialing' && trialEndsAt
                ? `Playtest mode active${trialEndsAt ? ` until ${trialEndsAt}` : ''}`
                : 'Billing is off during playtesting'}
            </p>
          </div>
          <Badge variant="neutral">
            playtest
          </Badge>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/settings/billing')}>
          View Billing Notes
        </Button>
      </div>
    </Card>
  );
}
