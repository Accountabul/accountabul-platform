'use client';
import RootWrap from '@/components/layout/root-layout';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import React, { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation';
import { useSupabaseAuth } from '../auth/SupabaseAuthProvider';
import { useSimpleAuth } from '../auth/useSupabaseAuth';

// Force dynamic rendering for this page
export const dynamic = 'force-dynamic';

const CallbackContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading } = useSupabaseAuth();
    const { handleUserPostAuth } = useSimpleAuth();
    
    const [isProcessing, setIsProcessing] = useState(true);
    const [message, setMessage] = useState('Processing authentication...');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleAuthCallback = async () => {
            try {
                // Check for error parameters
                const error = searchParams.get('error');
                const errorDescription = searchParams.get('error_description');
                
                if (error) {
                    setError(errorDescription || error);
                    setIsProcessing(false);
                    return;
                }
                const type = searchParams.get('type');

                if (type === 'recovery') {
                    // Password reset flow
                    setMessage('Password reset confirmed. Please set your new password.');
                    setTimeout(() => {
                        router.push('/auth/reset-password');
                    }, 2000);
                    return;
                }

                if (type === 'signup') {
                    // Email confirmation flow
                    setMessage('Email confirmed successfully! Redirecting to dashboard...');
                    
                    // Wait for user to be loaded
                    if (user) {
                        await handleUserPostAuth(user);
                        router.push('/');
                    } else {
                        // Wait a bit for the user to be set
                        setTimeout(() => {
                            if (user) {
                                handleUserPostAuth(user);
                                router.push('/');
                            } else {
                                router.push('/auth?message=Please sign in to continue');
                            }
                        }, 1000);
                    }
                    return;
                }

                // If user is already authenticated, redirect to dashboard
                if (user && !loading) {
                    setMessage('Authentication successful! Redirecting...');
                    await handleUserPostAuth(user);
                    router.push('/');
                    return;
                }

                // Check for pending form responses
                const pendingFormResponses = localStorage.getItem('pending_form_responses');
                if (pendingFormResponses && user) {
                    setMessage('Completing your form submission...');
                    await handleUserPostAuth(user);
                    // The dashboard will handle the pending form submission
                    router.push('/');
                    return;
                }

                // Default case - redirect to auth page
                if (!user && !loading) {
                    router.push('/auth');
                }

            } catch (error) {
                console.error('Auth callback error:', error);
                setError(error instanceof Error ? error.message : 'An unexpected error occurred');
            } finally {
                setIsProcessing(false);
            }
        };

        // Don't process if we're still loading the initial auth state
        if (!loading) {
            handleAuthCallback();
        }
    }, [user, loading, searchParams, router, handleUserPostAuth]);

    // Show error state
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4">
                <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                        Authentication Error
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                        {error}
                    </p>
                    <button
                        onClick={() => router.push('/auth')}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // Show loading/processing state
    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                {isProcessing ? (
                    <>
                        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                            {message}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            Please wait while we complete your authentication...
                        </p>
                    </>
                ) : (
                    <>
                        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                            Success!
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            {message}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

const CallbackPage = () => {
    return (
        <RootWrap>
            <Suspense fallback={
                <div className="flex flex-col items-center justify-center min-h-screen p-4">
                    <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                            Loading...
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            Please wait...
                        </p>
                    </div>
                </div>
            }>
                <CallbackContent />
            </Suspense>
        </RootWrap>
    );
};

export default CallbackPage;
