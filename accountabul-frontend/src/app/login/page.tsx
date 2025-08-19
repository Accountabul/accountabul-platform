"use client";
import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { AuthForm } from '../auth/components/AuthForm';
import { useSupabaseAuth } from '../auth/SupabaseAuthProvider';
import RootWrap from '@/components/layout/root-layout';
import { Loader2 } from 'lucide-react';

function LoginPageContent() {
  const router = useRouter();
  const { user, loading } = useSupabaseAuth();

  useEffect(() => {
    if (user && !loading) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleAuthSuccess = () => {
    router.push('/dashboard');
  };

  const handleModeChange = (newMode: 'login' | 'signup') => {
    if (newMode === 'signup') {
      // router.push('/auth?mode=signup');
      router.push('/roles');
    }
  };

  if (loading) {
    return (
      <RootWrap>
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <div className="text-lg text-gray-600">Loading...</div>
          </div>
        </div>
      </RootWrap>
    );
  }

  if (user) {
    return null; // Will redirect to dashboard
  }

  return (
    <RootWrap>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border border-gray-200">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-600">
              Sign in to your ACCOUNTABL account
            </p>
          </div>
          
          <AuthForm 
            mode="login" 
            onSuccess={handleAuthSuccess}
            onModeChange={handleModeChange}
          />
        </div>
      </div>
    </RootWrap>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <RootWrap>
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <div className="text-lg text-gray-600">Loading...</div>
          </div>
        </div>
      </RootWrap>
    }>
      <LoginPageContent />
    </Suspense>
  );
}
