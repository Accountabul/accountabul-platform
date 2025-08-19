/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from '@/lib/supabase';

/**
 * Get the current access token from Supabase session
 * @returns Promise<string | null> - Returns access token or null if not authenticated
 */
export const getAccessToken = async (): Promise<string | null> => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    return session?.access_token || null;
  } catch (error) {
    console.error('Error fetching access token:', error);
    return null;
  }
};

/**
 * Get API headers with access token for authenticated requests
 * @returns Promise<Record<string, string>> - Returns headers object with access token
 */
export const getApiHeaders = async (): Promise<Record<string, string>> => {
  const accessToken = await getAccessToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (accessToken) {
    headers['X-ACCESS-TOKEN'] = accessToken;
  }
  
  return headers;
};

/**
 * Get API headers with custom access token
 * @param token - Custom access token to use
 * @returns Record<string, string> - Returns headers object with provided token
 */
export const getApiHeadersWithToken = (token: string): Record<string, string> => {
  return {
    'Content-Type': 'application/json',
    'X-ACCESS-TOKEN': token,
  };
};

/**
 * Check if user is authenticated (has valid session)
 * @returns Promise<boolean> - Returns true if user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getAccessToken();
  return token !== null;
};

/**
 * Get user information from current session
 * @returns Promise<any | null> - Returns user object or null if not authenticated
 */
export const getCurrentUser = async (): Promise<any | null> => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    return session?.user || null;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
};

/**
 * API configuration constants
 */
export const API_CONFIG = {
  // Base URL for your API
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
  
  // Common headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
  
  // Timeout for API requests (in milliseconds)
  REQUEST_TIMEOUT: 30000,
  
  // Token header name
  TOKEN_HEADER: 'X-ACCESS-TOKEN',
  
  // Authorization header name
  AUTH_HEADER: 'Authorization',
};

/**
 * Make authenticated API request with automatic token handling
 * @param url - API endpoint URL
 * @param options - Fetch options
 * @returns Promise<Response> - Fetch response
 */
export const authenticatedFetch = async (
  url: string, 
  options: RequestInit = {}
): Promise<Response> => {
  const headers = await getApiHeaders();
  
  const requestOptions: RequestInit = {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  };
  
  // Add base URL if it's a relative URL
  const fullUrl = url.startsWith('http') ? url : `${API_CONFIG.BASE_URL}${url}`;
  
  return fetch(fullUrl, requestOptions);
};

/**
 * Utility function to handle API responses
 * @param response - Fetch response
 * @returns Promise<any> - Parsed response data
 */
export const handleApiResponse = async (response: Response): Promise<any> => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }
  
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  
  return response.text();
};

/**
 * Complete API call with authentication and error handling
 * @param url - API endpoint URL
 * @param options - Fetch options
 * @returns Promise<any> - Parsed response data
 */
export const apiCall = async (url: string, options: RequestInit = {}): Promise<any> => {
  try {
    const response = await authenticatedFetch(url, options);
    return await handleApiResponse(response);
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

/**
 * ACS Token Management
 */

// ACS token storage key
const ACS_TOKEN_STORAGE_KEY = 'acs_access_token';
const ACS_USER_ID_STORAGE_KEY = 'acs_user_id';
const ACS_TOKEN_EXPIRY_KEY = 'acs_token_expiry';

interface ACSTokenResponse {
  acsUserId: string;
  accessToken: string;
}

/**
 * Get ACS token from localStorage if valid
 * @returns string | null - Returns cached ACS token or null if expired/missing
 */
export const getCachedACSToken = (): string | null => {
  try {
    const token = localStorage.getItem(ACS_TOKEN_STORAGE_KEY);
    const expiry = localStorage.getItem(ACS_TOKEN_EXPIRY_KEY);
    
    if (!token || !expiry) {
      return null;
    }
    
    // Check if token is expired (with 5 minute buffer)
    const expiryTime = parseInt(expiry);
    const now = Date.now();
    const fiveMinutesBuffer = 5 * 60 * 1000; // 5 minutes in milliseconds
    
    if (now >= (expiryTime - fiveMinutesBuffer)) {
      // Token is expired or about to expire, clear it
      clearACSTokenCache();
      return null;
    }
    
    return token;
  } catch (error) {
    console.error('Error getting cached ACS token:', error);
    return null;
  }
};

/**
 * Cache ACS token in localStorage
 * @param token - ACS access token
 * @param userId - ACS user ID
 * @param expiryInSeconds - Token expiry time in seconds from now (default 24 hours)
 */
export const cacheACSToken = (token: string, userId: string, expiryInSeconds: number = 86400): void => {
  try {
    const expiryTime = Date.now() + (expiryInSeconds * 1000);
    
    localStorage.setItem(ACS_TOKEN_STORAGE_KEY, token);
    localStorage.setItem(ACS_USER_ID_STORAGE_KEY, userId);
    localStorage.setItem(ACS_TOKEN_EXPIRY_KEY, expiryTime.toString());
  } catch (error) {
    console.error('Error caching ACS token:', error);
  }
};

/**
 * Clear ACS token cache
 */
export const clearACSTokenCache = (): void => {
  try {
    localStorage.removeItem(ACS_TOKEN_STORAGE_KEY);
    localStorage.removeItem(ACS_USER_ID_STORAGE_KEY);
    localStorage.removeItem(ACS_TOKEN_EXPIRY_KEY);
  } catch (error) {
    console.error('Error clearing ACS token cache:', error);
  }
};

/**
 * Get cached ACS user ID
 * @returns string | null - Returns cached ACS user ID or null
 */
export const getCachedACSUserId = (): string | null => {
  try {
    return localStorage.getItem(ACS_USER_ID_STORAGE_KEY);
  } catch (error) {
    console.error('Error getting cached ACS user ID:', error);
    return null;
  }
};

/**
 * Fetch ACS token from API based on user role
 * @param profileId - User's profile ID (vendor_id or buyer_id)
 * @param userRole - User's role ('vendor' or 'buyer')
 * @returns Promise<ACSTokenResponse | null> - Returns ACS token data or null
 */
export const fetchACSToken = async (profileId: string, userRole: 'vendor' | 'buyer'): Promise<ACSTokenResponse | null> => {
  try {
    const headers = await getApiHeaders();
    const endpoint = userRole === 'vendor' 
      ? `/acs-chat/get_acs_token/?vendor_id=${profileId}`
      : `/acs-chat/get_acs_token/?buyer_id=${profileId}`;
    
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        ...headers,
        'X-CHUB-ACCESS-TOKEN': headers['X-ACCESS-TOKEN'] || '',
        'X-CHUB-ID-TOKEN': headers['X-ACCESS-TOKEN'] || '', // Using same token for both headers
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`ACS Token API Error: ${response.status} - ${errorText}`);
      return null;
    }

    const data = await response.json();
    
    if (data.errors) {
      console.error('ACS Token API returned errors:', data.errors);
      return null;
    }

    return data.data as ACSTokenResponse;
  } catch (error) {
    console.error('Error fetching ACS token:', error);
    return null;
  }
};

/**
 * Get ACS access token for current user (with caching)
 * @param profileId - User's profile ID
 * @param userRole - User's role ('vendor' or 'buyer')
 * @param forceRefresh - Force refresh token even if cached version exists
 * @returns Promise<string | null> - Returns ACS access token or null
 */
export const getACSAccessToken = async (
  profileId: string, 
  userRole: 'vendor' | 'buyer',
  forceRefresh: boolean = false
): Promise<string | null> => {
  try {
    // Check cached token first (unless force refresh is requested)
    if (!forceRefresh) {
      const cachedToken = getCachedACSToken();
      if (cachedToken) {
        return cachedToken;
      }
    }

    // Fetch new token from API
    const tokenData = await fetchACSToken(profileId, userRole);
    
    if (tokenData) {
      // Cache the new token (24 hours expiry)
      cacheACSToken(tokenData.accessToken, tokenData.acsUserId, 24 * 60 * 60);
      return tokenData.accessToken;
    }

    return null;
  } catch (error) {
    console.error('Error getting ACS access token:', error);
    return null;
  }
};

/**
 * Get API headers with both regular and ACS access tokens
 * @param profileId - User's profile ID (optional, for ACS token)
 * @param userRole - User's role (optional, for ACS token)
 * @returns Promise<Record<string, string>> - Returns headers with both tokens
 */
export const getApiHeadersWithACS = async (
  profileId?: string, 
  userRole?: 'vendor' | 'buyer'
): Promise<Record<string, string>> => {
  const headers = await getApiHeaders();
  
  // Add ACS token if profile info is provided
  if (profileId && userRole) {
    const acsToken = await getACSAccessToken(profileId, userRole);
    if (acsToken) {
      headers['X-ACS-ACCESS-TOKEN'] = acsToken;
    }
  }
  
  return headers;
};

/**
 * Utility function to get user profile ID and role from auth context
 * This should be imported and used with your auth context
 */
export const getUserProfileInfo = async (): Promise<{ profileId: string; userRole: 'vendor' | 'buyer' } | null> => {
  try {
    // This is a placeholder - you'll need to implement this based on your auth context
    // Example implementation would be:
    /*
    const { vendor, buyer } = getUserRoleData();
    const effectiveRole = getEffectiveRole();
    
    if (effectiveRole === 'vendor' && vendor?.id) {
      return { profileId: vendor.id, userRole: 'vendor' };
    } else if (effectiveRole === 'buyer' && buyer?.id) {
      return { profileId: buyer.id, userRole: 'buyer' };
    }
    */
    
    return null;
  } catch (error) {
    console.error('Error getting user profile info:', error);
    return null;
  }
};

/**
 * Complete API call with both authentication and ACS token handling
 * @param url - API endpoint URL
 * @param options - Fetch options
 * @param includeACS - Whether to include ACS token in headers
 * @param profileId - User's profile ID (for ACS token)
 * @param userRole - User's role (for ACS token)
 * @returns Promise<any> - Parsed response data
 */
export const apiCallWithACS = async (
  url: string, 
  options: RequestInit = {},
  includeACS: boolean = false,
  profileId?: string,
  userRole?: 'vendor' | 'buyer'
): Promise<any> => {
  try {
    const headers = includeACS && profileId && userRole 
      ? await getApiHeadersWithACS(profileId, userRole)
      : await getApiHeaders();
    
    const requestOptions: RequestInit = {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };
    
    // Add base URL if it's a relative URL
    const fullUrl = url.startsWith('http') ? url : `${API_CONFIG.BASE_URL}${url}`;
    
    const response = await fetch(fullUrl, requestOptions);
    return await handleApiResponse(response);
  } catch (error) {
    console.error('API call with ACS failed:', error);
    throw error;
  }
};
