'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Landing from "@/components/landing/page";
import RootWrap from "@/components/layout/root-layout";
import { useSimpleAuth, getEffectiveRole } from './auth/useSupabaseAuth';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, authLoading } = useSimpleAuth();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [redirectAttempted, setRedirectAttempted] = useState<boolean>(false);
  useEffect(() => {
    const checkAuthAndRedirect = (): void => {
      if (typeof window === 'undefined') return;
      
      const authLoadingStateStr = localStorage.getItem('auth_loading_state');
      if (authLoadingStateStr) {
        setIsLoading(true);
        return;
      }
      
      const userDetailsStr = localStorage.getItem('user_details');
      
      // Only redirect if we have both authentication AND user details AND effective role
      const effectiveRole = userDetailsStr ? (() => {
        try {
          const userData = JSON.parse(userDetailsStr);
          return userData?.data ? getEffectiveRole() : null;
        } catch {
          return null;
        }
      })() : null;
      
      const isLoggedIn = isAuthenticated && userDetailsStr && effectiveRole;

      if (isLoggedIn && !redirectAttempted && !authLoading) {
        setRedirectAttempted(true);
        router.replace('/dashboard');
      } else if (!authLoading) {
        setIsLoading(false);
      }
    };

    checkAuthAndRedirect();

    const handleStorageChange = (event: StorageEvent): void => {
      if (event.key === 'auth_loading_state' || event.key === 'user_details') {
        checkAuthAndRedirect();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    const intervalId = setInterval(checkAuthAndRedirect, 300);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(intervalId);
    };
  }, [isAuthenticated, authLoading, router, redirectAttempted]);

  if (isLoading || authLoading) {
    return (
      <RootWrap>
        <div className="flex h-screen w-full flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-blue-500 animate-spin"></div>
              <Loader2 className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-blue-500 animate-pulse" />
            </div>
          </div>
        </div>
      </RootWrap>
    );
  }

  return (
    <RootWrap>
      <Landing />
    </RootWrap>
  );
}