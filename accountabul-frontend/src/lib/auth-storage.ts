/**
 * Utility functions for managing auth-related localStorage keys
 * This ensures consistency across the application
 */

// All auth-related localStorage keys used in the application
export const AUTH_STORAGE_KEYS = {
  // Core auth keys from STORAGE_KEYS constants
  USER_INFO: 'user_info',
  USER_DETAILS: 'user_details', 
  ACCESS_TOKEN: 'access_token',
  USER_ROLE: 'current_role',
  
  // Additional auth flow keys
  AUTH_LOADING_STATE: 'auth_loading_state',
  IS_SIGNUP_FLOW: 'is_signup_flow',
  SIGNUP_ROLE: 'signup_role',
  ROLE: 'role',
  CURRENT_ROLE: 'current_role',
  POST_AUTH_IN_PROGRESS: 'post_auth_in_progress',
  EXPLICIT_LOGOUT: 'explicit_logout',
  PENDING_VERIFICATION_USER: 'pending_verification_user',
  
  // User data keys
  PENDING_FORM_RESPONSES: 'pending_form_responses',
  
  // ACS (Azure Communication Services) keys
  ACS_ACCESS_TOKEN: 'acs_access_token',
  ACS_USER_ID: 'acs_user_id',
  ACS_TOKEN_EXPIRY: 'acs_token_expiry',
} as const;

/**
 * Clears all auth-related localStorage keys
 * Use this function to ensure complete cleanup on logout
 */
export const clearAllAuthStorage = (): void => {
  Object.values(AUTH_STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};

/**
 * Gets all auth-related localStorage keys and their values
 * Useful for debugging auth state
 */
export const getAuthStorageSnapshot = (): Record<string, string | null> => {
  const snapshot: Record<string, string | null> = {};
  
  Object.entries(AUTH_STORAGE_KEYS).forEach(([keyName, storageKey]) => {
    snapshot[keyName] = localStorage.getItem(storageKey);
  });
  
  return snapshot;
};

/**
 * Checks if any auth-related data exists in localStorage
 */
export const hasAuthData = (): boolean => {
  return Object.values(AUTH_STORAGE_KEYS).some(key => 
    localStorage.getItem(key) !== null
  );
};
