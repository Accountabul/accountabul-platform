/* eslint-disable @typescript-eslint/no-explicit-any */
import { getApiHeaders, getACSAccessToken, getCachedACSUserId } from '@/config/api';
import { getUserRoleData, getEffectiveRole, API_BASE_URL } from '@/app/auth/useSupabaseAuth';

// Types and Interfaces
export interface ChatParticipant {
  acsId: string;
  displayName?: string;
  role?: 'vendor' | 'buyer';
}

export interface ChatThread {
  chatThreadId: string;
  name: string;
  participants: string[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  senderAcsId: string;
  createdAt?: string;
  messageType?: 'text' | 'html';
}

export interface CreateChatThreadRequest {
  participant_acs_ids: string[];
  sender_acs_id: string;
  thread_name?: string;
}

export interface SendMessageRequest {
  chat_thread_id: string;
  message: string;
  message_type?: 'text' | 'html';
}

export interface ChatServiceError {
  message: string;
  code?: string;
  details?: any;
}

/**
 * ChatService class for managing Azure Communication Services chat functionality
 * Automatically handles vendor/buyer role detection and ACS token management
 */
export class ChatService {
  private static instance: ChatService;

  private constructor() {}

  /**
   * Get singleton instance of ChatService
   */
  public static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService();
    }
    return ChatService.instance;
  }

  /**
   * Get current user's profile information based on role
   * @returns Promise<{profileId: string, userRole: 'vendor' | 'buyer', acsId?: string} | null>
   */
  private async getCurrentUserInfo(): Promise<{
    profileId: string;
    userRole: 'vendor' | 'buyer';
    acsId?: string;
  } | null> {
    try {
      const { vendor, buyer } = getUserRoleData();
      const effectiveRole = getEffectiveRole();

      if (effectiveRole === 'vendor' && vendor?.id) {
        // Get ACS user ID from cached token data
        const acsId = getCachedACSUserId();
        return {
          profileId: vendor.id,
          userRole: 'vendor',
          acsId: acsId || undefined,
        };
      } else if (effectiveRole === 'buyer' && buyer?.id) {
        // Get ACS user ID from cached token data
        const acsId = getCachedACSUserId();
        return {
          profileId: buyer.id,
          userRole: 'buyer',
          acsId: acsId || undefined,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting current user info:', error);
      return null;
    }
  }

  /**
   * Get API headers with ACS token
   * @returns Promise<Record<string, string>>
   */
  private async getACSHeaders(): Promise<Record<string, string>> {
    const userInfo = await this.getCurrentUserInfo();
    const headers = await getApiHeaders();

    if (userInfo) {
      // Get ACS token for current user
      const acsToken = await getACSAccessToken(userInfo.profileId, userInfo.userRole);
      
      if (acsToken) {
        headers['ACS-ACCESS-TOKEN'] = acsToken;
      }
    }

    return headers;
  }

  /**
   * Build API URL based on user role
   * @param endpoint - API endpoint
   * @returns string - Complete API URL with role-based query parameters
   */
  private async buildApiUrl(endpoint: string): Promise<string> {
    const userInfo = await this.getCurrentUserInfo();
    
    if (!userInfo) {
      throw new Error('User information not available');
    }

    const roleParam = userInfo.userRole === 'vendor' 
      ? `vendor_id=${userInfo.profileId}`
      : `buyer_id=${userInfo.profileId}`;

    const separator = endpoint.includes('?') ? '&' : '?';
    return `${API_BASE_URL}${endpoint}${separator}${roleParam}`;
  }

  /**
   * Handle API response and errors
   * @param response - Fetch response
   * @returns Promise<any> - Parsed response data
   */
  private async handleResponse(response: Response): Promise<any> {
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Chat API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    if (data.errors) {
      throw new Error(`Chat API returned errors: ${JSON.stringify(data.errors)}`);
    }

    return data.data;
  }

  /**
   * Create a new chat thread
   * @param participantAcsIds - Array of participant ACS IDs
   * @param threadName - Optional thread name
   * @returns Promise<{chatThreadId: string}>
   */
  public async createChatThread(
    participantAcsIds: string[],
    threadName?: string
  ): Promise<{ chatThreadId: string }> {
    try {
      const userInfo = await this.getCurrentUserInfo();
      
      if (!userInfo) {
        throw new Error('User information not available');
      }

      // Get current user's ACS ID from the ACS token API if not available
      const senderAcsId = userInfo.acsId;
      if (!senderAcsId) {
        // This would typically come from your ACS token response
        // You might need to call the get_acs_token API to get the acsUserId
        throw new Error('Current user ACS ID not available. Please ensure ACS token is initialized.');
      }

      const url = await this.buildApiUrl('/acs-chat/create_chat_thread/');
      const headers = await this.getACSHeaders();

      const requestBody: CreateChatThreadRequest = {
        participant_acs_ids: participantAcsIds,
        sender_acs_id: senderAcsId,
        ...(threadName && { thread_name: threadName }),
      };

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error creating chat thread:', error);
      throw error;
    }
  }

  /**
   * Get all chat threads for the current user
   * @returns Promise<{chatThreads: ChatThread[]}>
   */
  public async getUserChatThreads(): Promise<{ chatThreads: ChatThread[] }> {
    try {
      // Validate ACS access first
      const validation = await this.validateACSAccess();
      if (!validation.isValid) {
        console.warn('ACS validation failed:', validation.message, validation.details);
        // Continue anyway, but log the warning
      }

      const url = await this.buildApiUrl('/acs-chat/get_user_chat_threads/');
      const headers = await this.getACSHeaders(); // Use ACS headers for proper authentication

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error getting user chat threads:', error);
      
      // Provide more specific error handling
      if (error instanceof Error && error.message.includes('Forbidden')) {
        throw new Error(`Access denied: The current user doesn't have permission to access chat threads. This might be because:
1. The user's ACS token is invalid or expired
2. The user is not properly added as a participant to the chat threads
3. The backend API doesn't recognize the user's role permissions
Original error: ${error.message}`);
      }
      
      throw error;
    }
  }

  /**
   * Send a message to a chat thread
   * @param chatThreadId - Chat thread ID
   * @param message - Message content
   * @param messageType - Message type ('text' or 'html')
   * @returns Promise<{status: string, messageId: string}>
   */
  public async sendMessage(
    chatThreadId: string,
    message: string,
    messageType: 'text' | 'html' = 'text'
  ): Promise<{ status: string; messageId: string }> {
    try {
      const url = await this.buildApiUrl('/acs-chat/send_message/');
      const headers = await this.getACSHeaders();

      const requestBody: SendMessageRequest = {
        chat_thread_id: chatThreadId,
        message,
        message_type: messageType,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  /**
   * Get messages from a chat thread
   * @param chatThreadId - Chat thread ID
   * @param limit - Optional limit for number of messages
   * @returns Promise<{messages: ChatMessage[]}>
   */
  public async getMessages(
    chatThreadId: string,
    limit?: number
  ): Promise<{ messages: ChatMessage[] }> {
    try {
      let endpoint = `/acs-chat/get_messages/?chat_thread_id=${encodeURIComponent(chatThreadId)}`;
      
      if (limit) {
        endpoint += `&limit=${limit}`;
      }

      const url = await this.buildApiUrl(endpoint);
      const headers = await this.getACSHeaders();

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error getting messages:', error);
      throw error;
    }
  }

  /**
   * Get messages with pagination
   * @param chatThreadId - Chat thread ID
   * @param pageSize - Number of messages per page
   * @param nextPageToken - Token for next page (optional)
   * @returns Promise<{messages: ChatMessage[], nextPageToken?: string}>
   */
  public async getMessagesPaginated(
    chatThreadId: string,
    pageSize: number = 20,
    nextPageToken?: string
  ): Promise<{ messages: ChatMessage[]; nextPageToken?: string }> {
    try {
      let endpoint = `/acs-chat/get_messages/?chat_thread_id=${encodeURIComponent(chatThreadId)}&page_size=${pageSize}`;
      
      if (nextPageToken) {
        endpoint += `&next_page_token=${encodeURIComponent(nextPageToken)}`;
      }

      const url = await this.buildApiUrl(endpoint);
      const headers = await this.getACSHeaders();

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error getting paginated messages:', error);
      throw error;
    }
  }

  /**
   * Start a chat with specific users
   * @param participantAcsIds - Array of participant ACS IDs to chat with
   * @param initialMessage - Optional initial message to send
   * @param threadName - Optional thread name
   * @returns Promise<{chatThreadId: string, messageId?: string}>
   */
  public async startChat(
    participantAcsIds: string[],
    initialMessage?: string,
    threadName?: string
  ): Promise<{ chatThreadId: string; messageId?: string }> {
    try {
      // Create chat thread
      const { chatThreadId } = await this.createChatThread(participantAcsIds, threadName);

      let messageId: string | undefined;

      // Send initial message if provided
      if (initialMessage) {
        const messageResponse = await this.sendMessage(chatThreadId, initialMessage);
        messageId = messageResponse.messageId;
      }

      return { chatThreadId, messageId };
    } catch (error) {
      console.error('Error starting chat:', error);
      throw error;
    }
  }

  /**
   * Get user's role-specific information
   * @returns Promise<{profileId: string, userRole: 'vendor' | 'buyer'}>
   */
  public async getCurrentUser(): Promise<{
    profileId: string;
    userRole: 'vendor' | 'buyer';
  }> {
    const userInfo = await this.getCurrentUserInfo();
    
    if (!userInfo) {
      throw new Error('User information not available');
    }

    return {
      profileId: userInfo.profileId,
      userRole: userInfo.userRole,
    };
  }

  /**
   * Check if chat service is ready (user is authenticated and has necessary info)
   * @returns Promise<boolean>
   */
  public async isReady(): Promise<boolean> {
    try {
      const userInfo = await this.getCurrentUserInfo();
      return userInfo !== null;
    } catch (error) {
      console.error('Error checking if chat service is ready:', error);
      return false;
    }
  }

  /**
   * Validate current user's ACS token and permissions
   * @returns Promise<{isValid: boolean, message: string, details?: any}>
   */
  public async validateACSAccess(): Promise<{
    isValid: boolean;
    message: string;
    details?: any;
  }> {
    try {
      const userInfo = await this.getCurrentUserInfo();
      
      if (!userInfo) {
        return {
          isValid: false,
          message: 'User information not available',
        };
      }

      if (!userInfo.acsId) {
        return {
          isValid: false,
          message: 'ACS User ID not found. Please ensure ACS token is initialized.',
          details: { userInfo },
        };
      }

      // Try to get ACS token
      const acsToken = await getACSAccessToken(userInfo.profileId, userInfo.userRole);
      
      if (!acsToken) {
        return {
          isValid: false,
          message: 'Failed to get ACS access token',
          details: { userInfo },
        };
      }

      return {
        isValid: true,
        message: 'ACS access validated successfully',
        details: {
          userRole: userInfo.userRole,
          profileId: userInfo.profileId,
          acsId: userInfo.acsId,
          hasToken: !!acsToken,
        },
      };
    } catch (error) {
      return {
        isValid: false,
        message: `ACS validation error: ${error}`,
        details: { error },
      };
    }
  }
}

// Export singleton instance
export const chatService = ChatService.getInstance();

// Export default for easy importing
export default chatService;
