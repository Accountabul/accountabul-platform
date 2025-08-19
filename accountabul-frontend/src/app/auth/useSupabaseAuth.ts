/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState, useCallback } from "react";
import { User } from '@supabase/supabase-js'
import { useSupabaseAuth } from './SupabaseAuthProvider'
import { supabase } from '@/lib/supabase'
import { clearAllAuthStorage } from "@/lib/auth-storage";
import { getApiHeaders } from "@/config/api";

// API constants - keep the same as your existing setup
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL!;
export const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID!;

// Storage keys to avoid typos
const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  USER_INFO: "user_info",
  USER_DETAILS: "user_details",
  USER_CLAIMS: "user_claims",
  USER_ROLE: "current_role",
};

const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // 1 second delay between retries

// Define return type for the hook - keeping the same interface for compatibility
interface UseSimpleAuthReturn {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  signup: (email: string, password: string, userData?: any) => Promise<User | null>;
  logout: () => Promise<void>;
  getAccessToken: () => Promise<string>;
  isLoading: boolean;
  authLoading: boolean;
  handleRedirect: () => Promise<void>; // Keep for compatibility
  redirectlogin: (email: string, password: string) => Promise<User | null>; // Keep for compatibility
  handleUserPostAuth: (user: User) => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>;
  updateUserMetadata: (metadata: Record<string, any>) => Promise<void>;
}

export const useSimpleAuth = (): UseSimpleAuthReturn => {
  const { 
    user: supabaseUser, 
    session, 
    loading: supabaseLoading, 
    signIn, 
    signUp, 
    signOut,
    resetPassword: supabaseResetPassword,
    getAccessToken: getSupabaseAccessToken 
  } = useSupabaseAuth()

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.USER_INFO) !== null;
  });
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const loadingState = localStorage.getItem('auth_loading_state');
    if (loadingState) {
      localStorage.removeItem('auth_loading_state');
    }
    return false;
  });

  const setGlobalLoading = (loading: boolean) => {
    setAuthLoading(loading);
    if (typeof window !== "undefined") {
      if (loading) {
        localStorage.setItem('auth_loading_state', 'true');
      } else {
        localStorage.removeItem('auth_loading_state');
      }
    }
  };

  // Sleep function for retry delays
  const sleep = (ms: number): Promise<void> => 
    new Promise(resolve => setTimeout(resolve, ms));

  // Retry wrapper function
  const withRetry = async <T,>(
    operation: () => Promise<T>, 
    onFinalFailure: (error: Error) => void
  ): Promise<T | null> => {
    let attempts = 0;
    
    while (attempts < MAX_RETRIES) {
      attempts++;
      try {
        return await operation();
      } catch (error) {
        console.error(`Attempt ${attempts} failed:`, error);
        
        if (attempts >= MAX_RETRIES) {
          onFinalFailure(error instanceof Error ? error : new Error(String(error)));
          return null;
        }
        
        await sleep(RETRY_DELAY);
      }
    }
    
    return null;
  };
  // Update user state when Supabase user changes
  useEffect(() => {
    if (supabaseUser) {
      setUser(supabaseUser);
      setIsAuthenticated(true);
      
      // Store user info in localStorage for compatibility
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify({
        username: supabaseUser.email,
        email: supabaseUser.email,
        id: supabaseUser.id,
        // Map Supabase user to Azure format for compatibility
        idTokenClaims: {
          sub: supabaseUser.id,
          emails: [supabaseUser.email],
          email: supabaseUser.email,
          // Map user_metadata to Azure format
          extension_PhoneNo: supabaseUser.user_metadata?.phone_number || supabaseUser.user_metadata?.phone || '',
          extension_Age: supabaseUser.user_metadata?.age || '',
          extension_Address: supabaseUser.user_metadata?.address || '',
          // Add any other custom claims from user metadata
          ...supabaseUser.user_metadata
        }
      }));      // Store access token
      if (session?.access_token) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.access_token);
      }
      
      // Check if this is a user returning from email verification
      const pendingVerificationUser = localStorage.getItem('pending_verification_user');
      if (pendingVerificationUser && supabaseUser.email_confirmed_at) {
        console.log('User email verified, completing signup flow');
        localStorage.removeItem('pending_verification_user');
        
        // Trigger post-auth flow for newly verified user
        handleUserPostAuth(supabaseUser).catch(error => {
          console.error('Post-verification auth failed:', error);
        });
        return;
      }
      
      // Only trigger user post-auth if we have a new user but no user_details
      // AND we're not in a loading state (to prevent multiple triggers)
      // AND no post-auth operation is currently in progress
      // AND email is confirmed
      const existingUserDetails = localStorage.getItem(STORAGE_KEYS.USER_DETAILS);
      const isPostAuthInProgress = localStorage.getItem('post_auth_in_progress');
      
      if (!existingUserDetails && !supabaseLoading && !isLoading && !isPostAuthInProgress && supabaseUser.email_confirmed_at) {
        console.log('No existing user details found, triggering post-auth flow');
        handleUserPostAuth(supabaseUser).catch(error => {
          console.error('Auto post-auth failed:', error);
        });
      } else if (existingUserDetails) {
        console.log('User details already exist, skipping post-auth flow');
      }} else if (!supabaseLoading) {
      // Only clear state when we're not loading and definitely have no user
      // This prevents clearing during temporary loading states
      setUser(null);
      setIsAuthenticated(false);
      
      // Only clear localStorage during explicit logout or when explicitly flagged
      const isExplicitLogout = localStorage.getItem('explicit_logout');
      if (isExplicitLogout) {
        console.log('Clearing user data due to explicit logout');
        Object.values(STORAGE_KEYS).forEach(key => {
          localStorage.removeItem(key);
        });
        // Don't remove the explicit_logout flag here, it will be removed after signOut
      }
    }
  }, [supabaseUser, session, supabaseLoading, isLoading]);
  const createUser = async (user: User): Promise<any> => {
    const role = localStorage.getItem('role');
    
    if (!user.id) {
      throw new Error('Missing user ID');
    }

    if (!role) {
      throw new Error('Missing role');
    }    // Extract user data from Supabase user object
    const userData = {
      name: user.user_metadata?.name || 
            user.user_metadata?.full_name || 
            user.email?.split('@')[0] || 
            'Unknown User',
      email: user.email || '',
      phone_number: (() => {
        const phone = user.user_metadata?.phone_number || 
                     user.user_metadata?.phone || 
                     user.user_metadata?.extension_PhoneNo || '';
        // Format phone number like Azure does (add +91- prefix if not present)
        return phone && !phone.startsWith('+91-') ? `+91-${phone}` : phone;
      })(),
      age: user.user_metadata?.age || 
           user.user_metadata?.extension_Age || '',
      address: user.user_metadata?.address || 
               user.user_metadata?.extension_Address || '',
      role: role,
      auth_id: user.id,
    };

    console.log('Creating user with data:', userData);

    const headers = await getApiHeaders();
    const response = await fetch(
      `${API_BASE_URL}/users/?tenant_id=${TENANT_ID}`,
      {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(userData),
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Failed to create user: ${response.status} - ${errorText}`);
    }
  
    return fetchUser(user.id);
  };
  
  const fetchUser = async (authId: string): Promise<any> => {
    if (!authId) {
      throw new Error('Auth ID is required to fetch user');
    }

    const headers = await getApiHeaders();
    const response = await fetch(
      `${API_BASE_URL}/users/?tenant_id=${TENANT_ID}&auth_id=${encodeURIComponent(authId)}`,
      { headers: headers }
    );
  
    if (response.ok) {
      return response.json();
    } else if (response.status === 404) {
      return null;
    } else {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Failed to fetch user: ${response.status} - ${errorText}`);
    }
  };
    const handleUserPostAuth = async (user: User): Promise<boolean> => {
    if (!user.id) {
      console.error("Missing user ID");
      setGlobalLoading(false);
      setIsLoading(false);
      return false;
    }

    // Prevent multiple concurrent post-auth operations
    const isPostAuthInProgress = localStorage.getItem('post_auth_in_progress');
    if (isPostAuthInProgress) {
      console.log('Post-auth already in progress, skipping');
      return false;
    }

    // Set flag to prevent concurrent operations
    localStorage.setItem('post_auth_in_progress', 'true');
  
    setGlobalLoading(true);
    setIsLoading(true);
    
    try {
      const userResult = await withRetry(
        async () => {
          let backendUser = await fetchUser(user.id);
          if (!backendUser) {
            backendUser = await createUser(user);
          }
          return backendUser;
        },
        (error) => {
          logout();
          console.error("Final user operation failure:", error);
          alert(`Authentication failed: Unable to retrieve or create user profile. Please try again later.`);
          setGlobalLoading(false); 
        }
      );
      
      if (userResult) {
        localStorage.setItem(STORAGE_KEYS.USER_DETAILS, JSON.stringify(userResult));
        if (localStorage.getItem('role')) {
          localStorage.removeItem('role');
        }
        // Clear the post-auth flag on success
        localStorage.removeItem('post_auth_in_progress');
        
        if (typeof window !== 'undefined') {
          window.location.href = '/dashboard';
        }
        return true;
      }
      setIsLoading(false);
      setGlobalLoading(false);
      localStorage.removeItem('post_auth_in_progress');
      return false;
    } catch (error) {
      console.error("Error in handleUserPostAuth:", error);
      setGlobalLoading(false);
      setIsLoading(false);
      localStorage.removeItem('post_auth_in_progress');
      return false;
    }
  };

  // Get access token with proper error handling
  const getAccessToken = useCallback(async (): Promise<string> => {
    const token = await getSupabaseAccessToken();
    if (!token) {
      throw new Error("No access token available. Please log in first.");
    }
    return token;
  }, [getSupabaseAccessToken]);

  // Login function
  const login = async (email: string, password: string): Promise<User | null> => {
    setIsLoading(true);
    setGlobalLoading(true);

    try {
      const { user: authUser, error } = await signIn(email, password);
      
      if (error) {
        throw new Error(error.message);
      }

      if (!authUser) {
        throw new Error("No user information returned from login");
      }

      const userCreationSuccess = await handleUserPostAuth(authUser);
      
      if (!userCreationSuccess) {
        console.warn("Post-auth user operations incomplete");
        setGlobalLoading(false);
      }

      return authUser;
    } catch (error) {
      console.error("Login failed:", error);
      setGlobalLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  // Signup function
  const signup = async (email: string, password: string, userData?: any): Promise<User | null> => {
    setIsLoading(true);
    setGlobalLoading(true);
  
    try {
      // Store a flag to indicate this is a signup flow
      localStorage.setItem('is_signup_flow', 'true');
      
      // Store the current role if it exists
      const role = localStorage.getItem('role');
      if (role) {
        localStorage.setItem('signup_role', role);
      }

      const { user: authUser, error } = await signUp(email, password, userData);
      
      if (error) {
        throw new Error(error.message);
      }

      if (!authUser) {
        throw new Error("No user information returned from signup");
      }

      // Handle email confirmation flow - this is the key difference from Azure
      if (!authUser.email_confirmed_at) {
        // User needs to verify email before proceeding
        setGlobalLoading(false);
        setIsLoading(false);
        
        // Store user info temporarily for when they come back after verification
        localStorage.setItem('pending_verification_user', JSON.stringify({
          id: authUser.id,
          email: authUser.email,
          metadata: authUser.user_metadata
        }));
        
        // Return user but don't trigger post-auth flow yet
        return authUser;
      }

      // If email is already confirmed (rare case), proceed with post-auth
      const userCreationSuccess = await handleUserPostAuth(authUser);
      
      if (!userCreationSuccess) {
        console.warn("Post-auth user operations incomplete");
        setGlobalLoading(false);
      }

      return authUser;
    } catch (error) {
      console.error("Signup failed:", error);
      setGlobalLoading(false);
      setIsLoading(false);
      throw error;
    }
  };

  // Redirect login (for compatibility)
  const redirectlogin = async (email: string, password: string): Promise<User | null> => {
    return login(email, password);
  };

  // Handle redirect (for compatibility)
  const handleRedirect = async () => {
    // Supabase handles redirects automatically, no action needed
    return;
  };  // Logout function
  const logout = async (): Promise<void> => {
    try {
      console.log('Starting logout process...');
      
      // Set explicit logout flag before clearing everything
      localStorage.setItem('explicit_logout', 'true');
      
      // Reset state immediately to prevent any authentication checks
      setIsAuthenticated(false);
      setUser(null);
      setIsLoading(false);
      setAuthLoading(false);

      // Sign out from Supabase first
      const { error } = await signOut();
      if (error) {
        console.error("Error during Supabase logout:", error);
      }

      // Use centralized function to clear all auth-related localStorage
      clearAllAuthStorage();
      
      // Additional cleanup - clear any remaining auth-related items that might not be in the list
      const authKeys = [
        'user_info', 'user_details', 'access_token', 'current_role',
        'auth_loading_state', 'is_signup_flow', 'signup_role', 'role',
        'post_auth_in_progress', 'explicit_logout', 'pending_verification_user',
        'pending_form_responses'
      ];
      
      authKeys.forEach(key => {
        localStorage.removeItem(key);
      });

      console.log('Logout completed, localStorage cleared');

      // Force navigation to clear any lingering state
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } catch (error) {
      console.error("Logout failed:", error);
      
      // Force logout even if there's an error
      setIsAuthenticated(false);
      setUser(null);
      setIsLoading(false);
      setAuthLoading(false);
      
      // Clear localStorage anyway
      const authKeys = [
        'user_info', 'user_details', 'access_token', 'current_role',
        'auth_loading_state', 'is_signup_flow', 'signup_role', 'role',
        'post_auth_in_progress', 'explicit_logout', 'pending_verification_user',
        'pending_form_responses'
      ];
      
      authKeys.forEach(key => {
        localStorage.removeItem(key);
      });
      
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  };

  // Reset password function
  const resetPassword = async (email: string): Promise<void> => {
    const { error } = await supabaseResetPassword(email);
    if (error) {
      throw new Error(error.message);
    }
  };

  // Function to update user metadata in Supabase
  const updateUserMetadata = async (metadata: Record<string, any>): Promise<void> => {
    const { error } = await supabase.auth.updateUser({
      data: metadata
    });
    
    if (error) {
      throw new Error(`Failed to update user metadata: ${error.message}`);
    }
  };
  return {
    isAuthenticated,
    user,
    login,
    signup,
    logout,
    redirectlogin,
    getAccessToken,
    handleUserPostAuth,
    isLoading: isLoading || supabaseLoading,
    authLoading,
    handleRedirect,
    resetPassword,
    updateUserMetadata
  };
};

// Interface for user role data - keep the same for compatibility
interface UserRoleData {
  role: 'vendor' | 'buyer' | 'both' | null;
  vendor: any;
  buyer: any;
  currentRole?: 'vendor' | 'buyer';
}

export const getUserRoleData = (): UserRoleData => {
  if (typeof window === 'undefined') {
    return { role: null, vendor: null, buyer: null };
  }

  try {
    // Get user details from localStorage
    const userDetailsString = localStorage.getItem(STORAGE_KEYS.USER_DETAILS);
    if (!userDetailsString) {
      console.warn("User details not found in localStorage");
      return { role: null, vendor: null, buyer: null };
    }

    let userDetailsWrapper;
    try {
      userDetailsWrapper = JSON.parse(userDetailsString);
    } catch (parseError) {
      console.error("Failed to parse user_details JSON:", parseError);
      localStorage.removeItem(STORAGE_KEYS.USER_DETAILS);
      return { role: null, vendor: null, buyer: null };
    }
    
    const userDetails = userDetailsWrapper.data;
    
    if (typeof userDetails !== 'object' || userDetails === null) {
      console.error("user_details.data is not a valid object");
      return { role: null, vendor: null, buyer: null };
    }

    // Safely check vendor existence
    const vendorExists = 
      'vendor' in userDetails && 
      userDetails.vendor !== null && 
      typeof userDetails.vendor === 'object' &&
      Object.keys(userDetails.vendor).length > 0;
    
    // Safely check buyer existence
    const buyerExists = 
      'buyer' in userDetails && 
      userDetails.buyer !== null && 
      typeof userDetails.buyer === 'object' &&
      Object.keys(userDetails.buyer || {}).length > 0;

    // Determine role based on vendor and buyer existence
    let role: 'vendor' | 'buyer' | 'both' | null = null;
    if (vendorExists && buyerExists) {
      role = 'both';
    } else if (vendorExists) {
      role = 'vendor';
    } else if (buyerExists) {
      role = 'buyer';
    }

    let currentRole = localStorage.getItem('current_role') as 'vendor' | 'buyer' | null;

    if (role === 'both') {
      if (!currentRole) {
        currentRole = 'buyer';
        localStorage.setItem('current_role', currentRole);
      }
    } else {
      currentRole = role;
    }

    return {
      role,
      vendor: userDetails.vendor || null,
      buyer: userDetails.buyer || null,
      currentRole: currentRole || undefined
    };
  } catch (error) {
    console.error("Error getting user role data:", error);
    return { role: null, vendor: null, buyer: null };
  }
};

export const changeUserRole = (newRole: 'vendor' | 'buyer') => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('current_role', newRole);
    return true;
  }
  return false;
};

export const getEffectiveRole = (): 'vendor' | 'buyer' | null => {
  const userData = getUserRoleData();
  
  if (userData.role === 'both') {
    return userData.currentRole || 'buyer';
  }
  
  return userData.role;
};
