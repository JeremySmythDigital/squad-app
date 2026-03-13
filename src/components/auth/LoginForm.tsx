import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../hooks/useAuth';
import { useToastActions } from '../../hooks/useToastActions';
import { loginSchema, type LoginForm as LoginFormData } from '../../schemas/auth.schema';
import { Input } from '../form';
import { Button } from '../ui';

type LoginMode = 'password' | 'magic';

export function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [loginMode, setLoginMode] = useState<LoginMode>('password');
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const { signIn, signInWithMagicLink, resetPassword } = useAuth();
  const toast = useToastActions();
  const navigate = useNavigate();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handlePasswordLogin = async (data: LoginFormData) => {
    setLoading(true);
    try {
      const { error } = await signIn(data.email, data.password);
      if (error) {
        form.setError('root', { message: error.message });
        return;
      }
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async (data: LoginFormData) => {
    setLoading(true);
    try {
      const { error, success } = await signInWithMagicLink(data.email);
      if (error) {
        form.setError('root', { message: error.message });
        return;
      }
      if (success) {
        toast.success('Magic link sent! Check your email to sign in.');
        setLoginMode('password'); // Reset to password mode
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = form.getValues('email');
    if (!email) {
      form.setError('email', { message: 'Enter your email first' });
      return;
    }

    setLoading(true);
    try {
      const { error, success } = await resetPassword(email);
      if (error) {
        form.setError('root', { message: error.message });
        return;
      }
      if (success) {
        toast.success('Password reset email sent! Check your inbox.');
        setShowForgotPassword(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = form.handleSubmit((data) => {
    if (loginMode === 'magic') {
      return handleMagicLink(data);
    }
    return handlePasswordLogin(data);
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Logo and app name */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-primary rounded-full flex items-center justify-center mb-4">
            <svg
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-display font-bold text-text tracking-tight">Squad</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">Your team, organized.</p>
        </div>

        {/* Login form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {form.formState.errors.root && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              {form.formState.errors.root.message}
            </div>
          )}

          <FormProvider {...form}>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input<LoginFormData>
                name="email"
                label="Email address"
                type="email"
                placeholder="coach@example.com"
                disabled={loading}
              />

              {loginMode === 'password' && !showForgotPassword && (
                <Input<LoginFormData>
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  disabled={loading}
                />
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
                isLoading={loading}
              >
                {loading
                  ? 'Please wait...'
                  : loginMode === 'magic'
                    ? 'Send magic link'
                    : 'Sign in'}
              </Button>
            </form>
          </FormProvider>

          {/* Mode switcher */}
          {!showForgotPassword && (
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => setLoginMode(loginMode === 'password' ? 'magic' : 'password')}
                className="w-full text-sm text-primary hover:text-emerald-800 transition-colors"
              >
                {loginMode === 'password'
                  ? 'Sign in with a magic link instead'
                  : 'Sign in with password instead'}
              </button>

              {loginMode === 'password' && (
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Forgot your password?
                </button>
              )}
            </div>
          )}

          {/* Forgot password flow */}
          {showForgotPassword && (
            <div className="mt-4 space-y-2">
              <p className="text-sm text-gray-600 text-center">
                Enter your email and we'll send you a link to reset your password.
              </p>
              <Button
                variant="primary"
                className="w-full"
                onClick={handleForgotPassword}
                disabled={loading}
                isLoading={loading}
              >
                Send reset link
              </Button>
              <button
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Back to sign in
              </button>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-medium text-primary hover:text-emerald-800 transition-colors"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}