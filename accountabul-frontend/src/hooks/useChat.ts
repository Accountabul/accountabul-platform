/* eslint-disable */
import { useState, useEffect, useCallback } from 'react';
import { chatService, ChatThread, ChatMessage } from '@/services/ChatService';
import { useACSToken } from '@/hooks/useACSToken';
import { toast } from 'sonner';

interface UseChatHookReturn {
  // Chat threads
  chatThreads: ChatThread[];
  isLoadingThreads: boolean;
  refreshThreads: () => Promise<void>;
  
  // Current chat
  currentChatId: string | null;
  currentMessages: ChatMessage[];
  isLoadingMessages: boolean;
  
  // Actions
  createChatThread: (participantAcsIds: string[], threadName?: string) => Promise<string | null>;
  startChat: (participantAcsIds: string[], initialMessage?: string, threadName?: string) => Promise<string | null>;
  sendMessage: (message: string) => Promise<boolean>;
  loadMessages: (chatThreadId: string) => Promise<void>;
  setCurrentChat: (chatThreadId: string | null) => void;
  
  // Status
  isReady: boolean;
  error: string | null;
}

/**
 * React hook for managing chat functionality
 * Provides easy access to chat operations with automatic state management
 */
export const useChat = (): UseChatHookReturn => {
  const { hasValidACSToken, isLoadingACS } = useACSToken();
  
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [isLoadingThreads, setIsLoadingThreads] = useState(false);
  
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if chat service is ready
  useEffect(() => {
    const checkReady = async () => {
      if (hasValidACSToken) {
        try {
          const ready = await chatService.isReady();
          setIsReady(ready);
          if (!ready) {
            setError('Chat service not ready. Please ensure you are logged in.');
          } else {
            setError(null);
          }
        } catch (err) {
          setError('Failed to initialize chat service');
          console.log('Chat service initialization error:', err);
          setIsReady(false);
        }
      } else {
        setIsReady(false);
        if (!isLoadingACS) {
          setError('ACS token not available');
        }
      }
    };

    checkReady();
  }, [hasValidACSToken, isLoadingACS]);

  // Load chat threads when service is ready
  useEffect(() => {
    if (isReady) {
      refreshThreads();
    }
  }, [isReady]);

  /**
   * Refresh chat threads list
   */
  const refreshThreads = useCallback(async () => {
    if (!isReady) return;

    setIsLoadingThreads(true);
    try {
      const response = await chatService.getUserChatThreads();
      setChatThreads(response.chatThreads || []);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load chat threads';
      console.error('Chat threads error:', err);
      setError(errorMessage);
      toast.error('Failed to load chat threads', {
        description: errorMessage,
      });
    } finally {
      setIsLoadingThreads(false);
    }
  }, [isReady]);

  /**
   * Create a new chat thread
   */
  const createChatThread = useCallback(async (
    participantAcsIds: string[],
    threadName?: string
  ): Promise<string | null> => {
    if (!isReady) {
      toast.error('Chat service not ready');
      return null;
    }

    try {
      const response = await chatService.createChatThread(participantAcsIds, threadName);
      
      // Refresh threads list to include the new thread
      await refreshThreads();
      
      toast.success('Chat thread created successfully');
      return response.chatThreadId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create chat thread';
      toast.error('Failed to create chat thread', {
        description: errorMessage,
      });
      return null;
    }
  }, [isReady, refreshThreads]);

  /**
   * Start a new chat with initial message
   */
  const startChat = useCallback(async (
    participantAcsIds: string[],
    initialMessage?: string,
    threadName?: string
  ): Promise<string | null> => {
    if (!isReady) {
      toast.error('Chat service not ready');
      return null;
    }

    try {
      const response = await chatService.startChat(participantAcsIds, initialMessage, threadName);
      
      // Refresh threads list to include the new thread
      await refreshThreads();
      
      // Automatically switch to the new chat
      setCurrentChatId(response.chatThreadId);
      await loadMessages(response.chatThreadId);
      
      toast.success('Chat started successfully');
      return response.chatThreadId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start chat';
      toast.error('Failed to start chat', {
        description: errorMessage,
      });
      return null;
    }
  }, [isReady, refreshThreads]);

  /**
   * Send a message to the current chat
   */
  const sendMessage = useCallback(async (message: string): Promise<boolean> => {
    if (!isReady || !currentChatId) {
      toast.error('No active chat selected');
      return false;
    }

    try {
      await chatService.sendMessage(currentChatId, message);
      
      // Reload messages to show the new message
      await loadMessages(currentChatId);
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      toast.error('Failed to send message', {
        description: errorMessage,
      });
      return false;
    }
  }, [isReady, currentChatId]);

  /**
   * Load messages for a specific chat thread
   */
  const loadMessages = useCallback(async (chatThreadId: string) => {
    if (!isReady) return;

    setIsLoadingMessages(true);
    try {
      const response = await chatService.getMessages(chatThreadId);
      setCurrentMessages(response.messages || []);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load messages';
      setError(errorMessage);
      toast.error('Failed to load messages', {
        description: errorMessage,
      });
    } finally {
      setIsLoadingMessages(false);
    }
  }, [isReady]);

  /**
   * Set the current active chat
   */
  const setCurrentChat = useCallback((chatThreadId: string | null) => {
    setCurrentChatId(chatThreadId);
    setCurrentMessages([]);
    
    if (chatThreadId) {
      loadMessages(chatThreadId);
    }
  }, [loadMessages]);

  return {
    // Chat threads
    chatThreads,
    isLoadingThreads,
    refreshThreads,
    
    // Current chat
    currentChatId,
    currentMessages,
    isLoadingMessages,
    
    // Actions
    createChatThread,
    startChat,
    sendMessage,
    loadMessages,
    setCurrentChat,
    
    // Status
    isReady,
    error,
  };
};

/**
 * Hook for managing a specific chat thread
 */
export const useChatThread = (chatThreadId: string) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { hasValidACSToken } = useACSToken();

  const loadMessages = useCallback(async () => {
    if (!hasValidACSToken || !chatThreadId) return;

    setIsLoading(true);
    try {
      const response = await chatService.getMessages(chatThreadId);
      setMessages(response.messages || []);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load messages';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [chatThreadId, hasValidACSToken]);

  const sendMessage = useCallback(async (message: string): Promise<boolean> => {
    if (!hasValidACSToken || !chatThreadId) return false;

    try {
      await chatService.sendMessage(chatThreadId, message);
      await loadMessages(); // Reload messages
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      toast.error('Failed to send message', {
        description: errorMessage,
      });
      return false;
    }
  }, [chatThreadId, hasValidACSToken, loadMessages]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    refreshMessages: loadMessages,
  };
};

export default useChat;
