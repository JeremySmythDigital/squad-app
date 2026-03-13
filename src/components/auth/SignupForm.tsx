import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../hooks/useAuth';
import { signupSchema, type SignupForm as SignupFormType } from '../../schemas';
import { Input, RadioGroup } from '../form';
import { Button } from '../ui';

export function SignupForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signUp } = useAuth();
  const navigate = useNavigate();

  const form = useForm<SignupFormType>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: '',
      password: '',
      fullName: '',
      role: 'parent',
    },
  });

  const handleSubmit = async (data: SignupFormType) => {
    setError(null);
    setLoading(true);

    try {
      const { error: signUpError, needsVerification } = await signUp(
        data.email,
        data.password,
        data.fullName,
        data.role
      );

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      // Redirect based on whether verification is needed
      if (needsVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else {
        navigate('/onboarding');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'coach', label: 'Coach', description: 'Manage team, events, and roster' },
    { value: 'parent', label: 'Parent', description: 'RSVP for events and receive updates' },
  ];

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
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">Create your account</p>
        </div>

        {/* Signup form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              {error}
            </div>
          )}

          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
              <Input<SignupFormType>
                name="fullName"
                label="Full name"
                placeholder="Jane Doe"
              />

              <Input<SignupFormType>
                name="email"
                label="Email address"
                type="email"
                placeholder="coach@example.com"
              />

              <Input<SignupFormType>
                name="password"
                label="Password"
                type="password"
                placeholder="Create a password"
              />

              <RadioGroup<SignupFormType>
                name="role"
                label="I am a:"
                options={roleOptions}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
                isLoading={loading}
              >
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          </FormProvider>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary hover:text-emerald-800 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
