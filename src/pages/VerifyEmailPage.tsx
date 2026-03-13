import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { resendVerification } = useAuth();
  const navigate = useNavigate();

  const handleResend = async () => {
    if (!email) {
      setError('No email address provided');
      return;
    }

    setResending(true);
    setError(null);

    try {
      const { error: resendError } = await resendVerification(email);
      if (resendError) {
        setError(resendError.message);
      } else {
        setResent(true);
        setTimeout(() => setResent(false), 60000); // Allow resend after 1 minute
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          {/* Email icon */}
          <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <svg
              className="h-8 w-8 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-display font-bold text-text mb-2">
            Check your email
          </h1>

          <p className="text-gray-700 dark:text-gray-300 mb-2">
            We've sent a verification link to:
          </p>

          <p className="font-medium text-text mb-6">
            {email || 'your email address'}
          </p>

          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            Click the link in the email to verify your account and get started.
          </p>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {resent && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              Verification email sent! Check your inbox.
            </div>
          )}

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={resending || resent}
              isLoading={resending}
            >
              {resent ? 'Email Sent' : 'Resend verification email'}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => navigate('/login')}
            >
              Back to sign in
            </Button>
          </div>

          <p className="mt-6 text-xs text-gray-600 dark:text-gray-400">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={handleResend}
              disabled={resending || resent}
              className="text-primary hover:underline"
            >
              try another email address
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}