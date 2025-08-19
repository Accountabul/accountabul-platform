"use client";

/* eslint-disable */
import React, { createContext, useContext, ReactNode } from 'react';
import { useACSToken } from '@/hooks/useACSToken';

interface ACSTokenHookReturn {
  acsToken: string | null;
  acsUserId: string | null;
  isLoadingACS: boolean;
  refreshACSToken: () => Promise<void>;
  clearACSToken: () => void;
  hasValidACSToken: boolean;
}

interface ACSTokenContextType extends ACSTokenHookReturn {}

const ACSTokenContext = createContext<ACSTokenContextType | null>(null);

interface ACSTokenProviderProps {
  children: ReactNode;
}

/**
 * Context provider component for ACS token management
 * You can wrap your app with this if you want to provide ACS tokens globally
 */
export const ACSTokenProvider: React.FC<ACSTokenProviderProps> = ({ children }) => {
  const acsTokenData = useACSToken();

  return (
    <ACSTokenContext.Provider value={acsTokenData}>
      {children}
    </ACSTokenContext.Provider>
  );
};

/**
 * Hook to use ACS token context
 * Must be used within an ACSTokenProvider
 */
export const useACSTokenContext = (): ACSTokenContextType => {
  const context = useContext(ACSTokenContext);
  if (!context) {
    throw new Error('useACSTokenContext must be used within an ACSTokenProvider');
  }
  return context;
};
