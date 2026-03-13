import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function AuthPage() {
  const { signOut } = useAuth();

  useEffect(() => {
    void signOut();
  }, [signOut]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto h-20 w-20 bg-primary rounded-full flex items-center justify-center mb-6">
          <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h1 className="text-5xl font-display font-bold text-text tracking-tight mb-4">Squad</h1>
        <p className="text-lg text-gray-700 dark:text-gray-300 mb-8">Your team, organized. For recreational youth sports teams.</p>

        <div className="space-y-4">
          <Link
            to="/login"
            className="block w-full bg-primary text-white py-4 rounded-xl font-medium text-lg hover:bg-emerald-800 transition-all shadow-lg"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="block w-full bg-white text-primary border-2 border-primary py-4 rounded-xl font-medium text-lg hover:bg-primary hover:text-white transition-all"
          >
            Create Account
          </Link>
        </div>

        <div className="mt-12 text-sm text-gray-600 dark:text-gray-400">
          <p className="mb-2">Join as a</p>
          <div className="flex justify-center gap-4">
            <span className="px-3 py-1 bg-white rounded-full border border-gray-200">Coach</span>
            <span className="px-3 py-1 bg-white rounded-full border border-gray-200">Parent</span>
          </div>
        </div>
      </div>
    </div>
  );
}
