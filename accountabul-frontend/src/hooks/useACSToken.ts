/* eslint-disable */
import React, { useState, useEffect, useCallback } from 'react';
import { 
  getACSAccessToken, 
  getCachedACSToken, 
  getCachedACSUserId,
  clearACSTokenCache 
} from '@/config/api';
import { getUserRoleData, getEffectiveRole } from '@/app/auth/useSupabaseAuth';

interface ACSTokenHookReturn {
  acsToken: string | null;
  acsUserId: string | null;
  isLoadingACS: boolean;
  refreshACSToken: () => Promise<void>;
  clearACSToken: () => void;
  hasValidACSToken: boolean;
}

/**
 * React hook for managing ACS (Azure Communication Services) tokens
 * Automatically handles token fetching, caching, and refreshing based on user role
 */
export const useACSToken = (): ACSTokenHookReturn => {
  const [acsToken, setAcsToken] = useState<string | null>(null);
  const [acsUserId, setAcsUserId] = useState<string | null>(null);
  const [isLoadingACS, setIsLoadingACS] = useState(false);
  // Track the current user role to detect role changes
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  // Get user role and profile information
  const getUserInfo = useCallback(() => {
    try {
      const { vendor, buyer } = getUserRoleData();
      const effectiveRole = getEffectiveRole();
      
      if (effectiveRole === 'vendor' && vendor?.id) {
        return { profileId: vendor.id, userRole: 'vendor' as const };
      } else if (effectiveRole === 'buyer' && buyer?.id) {
        return { profileId: buyer.id, userRole: 'buyer' as const };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting user info for ACS:', error);
      return null;
    }
  }, []);

  // Load cached tokens on component mount
  useEffect(() => {
    const cachedToken = getCachedACSToken();
    const cachedUserId = getCachedACSUserId();
    
    if (cachedToken && cachedUserId) {
      setAcsToken(cachedToken);
      setAcsUserId(cachedUserId);
    }
  }, []);

  // Fetch ACS token from API
  const fetchACSToken = useCallback(async (forceRefresh: boolean = false) => {
    const userInfo = getUserInfo();
    
    if (!userInfo) {
      console.warn('Cannot fetch ACS token: User profile information not available');
      return;
    }

    setIsLoadingACS(true);
    
    try {
      const token = await getACSAccessToken(
        userInfo.profileId, 
        userInfo.userRole, 
        forceRefresh
      );
      
      if (token) {
        setAcsToken(token);
        // Also update the user ID from cache after successful fetch
        const userId = getCachedACSUserId();
        setAcsUserId(userId);
      } else {
        console.warn('Failed to fetch ACS token');
        setAcsToken(null);
        setAcsUserId(null);
      }
    } catch (error) {
      console.error('Error fetching ACS token:', error);
      setAcsToken(null);
      setAcsUserId(null);
    } finally {
      setIsLoadingACS(false);
    }
  }, [getUserInfo]);

  // Clear ACS token from both state and cache
  const clearACSToken = useCallback(() => {
    clearACSTokenCache();
    setAcsToken(null);
    setAcsUserId(null);
  }, []);

  // Initialize ACS token when user info becomes available and detect role changes
  useEffect(() => {
    const userInfo = getUserInfo();
    
    // Check if user role has changed
    const newUserRole = userInfo ? `${userInfo.userRole}-${userInfo.profileId}` : null;
    
    if (newUserRole !== currentUserRole) {
      console.log('User role changed, clearing ACS tokens:', {
        oldRole: currentUserRole,
        newRole: newUserRole
      });
      
      // Clear existing tokens when role changes
      clearACSToken();
      setCurrentUserRole(newUserRole);
      
      // Fetch new tokens for the new role
      if (userInfo) {
        fetchACSToken(true); // Force refresh for role change
      }
    } else if (userInfo && !acsToken && !isLoadingACS) {
      // Normal token fetch if no role change
      fetchACSToken();
    }
  }, [getUserInfo, acsToken, isLoadingACS, fetchACSToken, currentUserRole, clearACSToken]);

  // Refresh ACS token (force refresh from API)
  const refreshACSToken = useCallback(async () => {
    await fetchACSToken(true);
  }, [fetchACSToken]);

  // Check if we have a valid ACS token
  const hasValidACSToken = Boolean(acsToken && acsUserId);

  return {
    acsToken,
    acsUserId,
    isLoadingACS,
    refreshACSToken,
    clearACSToken,
    hasValidACSToken,
  };
};

/**
 * Helper hook to get ACS token with automatic refresh
 * Returns a function that always provides a valid token or null
 */
export const useACSTokenGetter = () => {
  const { acsToken, refreshACSToken, hasValidACSToken } = useACSToken();

  const getValidACSToken = useCallback(async (): Promise<string | null> => {
    if (hasValidACSToken) {
      return acsToken;
    }

    // Try to refresh if we don't have a valid token
    await refreshACSToken();
    
    // Return the cached token after refresh attempt
    return getCachedACSToken();
  }, [acsToken, hasValidACSToken, refreshACSToken]);

  return getValidACSToken;
};

/**
 * Utility function to get ACS headers for API calls
 * @returns Promise<Record<string, string>> - Returns headers with ACS token
 */
export const getACSHeaders = async (): Promise<Record<string, string>> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const cachedToken = getCachedACSToken();
  if (cachedToken) {
    headers['X-ACS-ACCESS-TOKEN'] = cachedToken;
  }

  return headers;
};

/**
 * Simple function to get current ACS token (synchronous)
 * @returns string | null - Returns cached ACS token or null
 */
export const getCurrentACSToken = (): string | null => {
  return getCachedACSToken();
};

/**
 * Simple function to get current ACS user ID (synchronous)
 * @returns string | null - Returns cached ACS user ID or null
 */
export const getCurrentACSUserId = (): string | null => {
  return getCachedACSUserId();
};
