"use client";
import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import RootWrap from '@/components/layout/root-layout';
import { Loader2 } from 'lucide-react';

function SignupPageContent() {
  const router = useRouter();

  // Redirect to roles page for signup instead of showing the form
  useEffect(() => {
    router.push('/roles');
  }, [router]);

  // This component will redirect immediately, so we show loading
  return (
    <RootWrap>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          <div className="text-lg text-gray-600">Redirecting to signup...</div>
        </div>
      </div>
    </RootWrap>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <RootWrap>
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            <div className="text-lg text-gray-600">Loading...</div>
          </div>
        </div>
      </RootWrap>
    }>
      <SignupPageContent />
    </Suspense>
  );
}
