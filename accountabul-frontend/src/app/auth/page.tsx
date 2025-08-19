"use client";
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthForm } from '../auth/components/AuthForm';
import { useSupabaseAuth } from '../auth/SupabaseAuthProvider';
import RootWrap from '@/components/layout/root-layout';
import { Loader2 } from 'lucide-react';

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'login' | 'signup'>(() => {
    return searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  });
  
  const { user, loading } = useSupabaseAuth();

  useEffect(() => {
    if (user && !loading) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const currentMode = searchParams.get('mode');
    if (currentMode === 'signup' || currentMode === 'login') {
      setMode(currentMode);
    }
  }, [searchParams]);

  const handleAuthSuccess = () => {
    router.push('/dashboard');
  };

  const handleModeChange = (newMode: 'login' | 'signup') => {
    setMode(newMode);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', newMode);
    router.replace(url.pathname + url.search);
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
              Welcome to ACCOUNTABL
            </h1>
            <p className="text-gray-600">
              {mode === 'login' 
                ? 'Sign in to your account to continue'
                : 'Create your account to get started'
              }
            </p>
          </div>
          
          <AuthForm 
            mode={mode} 
            onSuccess={handleAuthSuccess}
            onModeChange={handleModeChange}
          />
        </div>
      </div>
    </RootWrap>
  );
}

export default function AuthPage() {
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
      <AuthPageContent />
    </Suspense>
  );
}
