/* eslint-disable */
"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback} from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Send, 
  MessageCircle, 
  Search,
  Loader2,
  RefreshCw,
  CheckCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '@/hooks/useChat';
import { useACSToken } from '@/hooks/useACSToken';
import {  getEffectiveRole } from '@/app/auth/useSupabaseAuth';
import { ChatThread, ChatMessage } from '@/services/ChatService';

interface ChatPageProps {
  initialChatId?: string;
}

const ChatPage: React.FC<ChatPageProps> = ({ initialChatId }) => {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(initialChatId || null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [myMessageIds, setMyMessageIds] = useState<Set<string>>(new Set());
  const [sentMessageTracker, setSentMessageTracker] = useState<Map<string, number>>(new Map());
  const [mySessionAcsId, setMySessionAcsId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  const {
    chatThreads,
    isLoadingThreads,
    refreshThreads,
    currentChatId,
    currentMessages,
    isLoadingMessages,
    sendMessage,
    setCurrentChat,
    isReady,
    error
  } = useChat();

  const { hasValidACSToken, acsUserId } = useACSToken();
  const effectiveRole = getEffectiveRole();

  // Set initial chat if provided
  useEffect(() => {
    if (initialChatId && isReady) {
      setCurrentChat(initialChatId);
      setSelectedChatId(initialChatId);
    }
  }, [initialChatId, isReady, setCurrentChat]);

  // Clear tracked message IDs when switching chats or when user role changes
  useEffect(() => {
    setMyMessageIds(new Set());
    setSentMessageTracker(new Map());
    setMySessionAcsId(null);
  }, [currentChatId, effectiveRole]); // Added effectiveRole to detect role changes

  // Clear session tracking when ACS user ID changes (role switch/login)
  useEffect(() => {

    
    // Clear our session tracking when the ACS user ID changes
    setMyMessageIds(new Set());
    setSentMessageTracker(new Map());
    setMySessionAcsId(null);
  }, [acsUserId]); // React to ACS user ID changes

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  // Filter chat threads based on search
  const filteredChatThreads = chatThreads.filter(thread =>
    thread.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort messages in ascending order (oldest first) for proper chat display
  const sortedMessages = [...currentMessages].sort((a, b) => {
    // If no timestamps, use message ID as fallback
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : parseInt(a.id) || 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : parseInt(b.id) || 0;
    return aTime - bTime;
  });



  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !currentChatId) return;

    setIsSending(true);
    const messageText = newMessage.trim();
    const sentAt = Date.now();
    setNewMessage(''); // Clear input immediately for better UX

    try {
      const success = await sendMessage(messageText);
      if (success) {
        // Track this message for identification only after successful send
        setSentMessageTracker(prev => new Map(prev.set(messageText, sentAt)));
        // Set up a timeout to identify our message
        setTimeout(() => {
          identifyMyRecentMessage(messageText, sentAt);
        }, 1000); // Increased delay to ensure message is fully loaded
        
        // Focus back to input
        messageInputRef.current?.focus();
      } else {
        // Restore message if failed
        setNewMessage(messageText);
        setSentMessageTracker(prev => {
          const newMap = new Map(prev);
          newMap.delete(messageText);
          return newMap;
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageText); // Restore message on error
      setSentMessageTracker(prev => {
        const newMap = new Map(prev);
        newMap.delete(messageText);
        return newMap;
      });
    } finally {
      setIsSending(false);
    }
  };

  // Helper function to identify our recently sent message
  const identifyMyRecentMessage = (messageText: string, sentAt: number) => {
    // Look for messages that match our sent content and were created around the time we sent them
    const candidateMessages = currentMessages.filter(m => {
      const contentMatch = m.content.trim() === messageText.trim();
      if (!contentMatch) return false;

      // Check timing - message should be created within 10 seconds of when we sent it
      const messageTime = m.createdAt ? new Date(m.createdAt).getTime() : sentAt;
      const timeDiff = Math.abs(messageTime - sentAt);
      return timeDiff <= 10000; // 10 seconds tolerance
    });

    if (candidateMessages.length > 0) {
      // If we have candidates, pick the most recent one
      const recentMessage = candidateMessages.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : parseInt(a.id) || 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : parseInt(b.id) || 0;
        return bTime - aTime; // Most recent first
      })[0];

      // Mark this message as ours
      setMyMessageIds(prev => new Set([...prev, recentMessage.id]));
      
      // Also track the ACS ID for this session
      if (recentMessage.senderAcsId && !mySessionAcsId) {
        setMySessionAcsId(recentMessage.senderAcsId);
        }

      // Clean up the tracker
      setSentMessageTracker(prev => {
        const newMap = new Map(prev);
        newMap.delete(messageText);
        return newMap;
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageTime = (timestamp?: string) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  const getSenderRole = (message: ChatMessage): 'me' | 'vendor' | 'buyer' | 'unknown' => {
      const isMe = isMyMessage(message);
    
    if (isMe) {
      return 'me';
    }
    
    const currentThread = filteredChatThreads.find(t => t.chatThreadId === currentChatId);
    
    if (currentThread && currentThread.participants.length === 2) {
      const uniqueSenders = [...new Set(currentMessages.map(m => m.senderAcsId))];
      if (uniqueSenders.length === 2) {
        // Check if we have any tracked messages to help identify our sender ID
        const myTrackedMessages = currentMessages.filter(m => myMessageIds.has(m.id));
        
        if (myTrackedMessages.length > 0) {
          // We have some tracked messages, so we can identify our sender ID(s)
          const mySenderIds = new Set(myTrackedMessages.map(m => m.senderAcsId));
          
          if (mySenderIds.has(message.senderAcsId)) {
            return 'me';
          } else {
            // Message is from the other sender, determine their role
            return effectiveRole === 'vendor' ? 'buyer' : 'vendor';
          }
        } else {
          // No tracked messages to help us, use generic opposite role
          return effectiveRole === 'vendor' ? 'buyer' : 'vendor';
        }
      } else if (uniqueSenders.length === 1) {
        // Only one sender - could be all from us or all from the other party
        // Check if we have any tracked messages
        if (myMessageIds.size > 0) {
          // We have tracked messages, so this is likely from us
          return 'me';
        } else {
          // No tracked messages, assume it's from the other party
          return effectiveRole === 'vendor' ? 'buyer' : 'vendor';
        }
      }
    }
    
    // Fallback: assume it's from the other party
    return effectiveRole === 'vendor' ? 'buyer' : 'vendor';
  };

  // Get display label for sender
  const getSenderLabel = (message: ChatMessage): string => {
    const senderRole = getSenderRole(message);
    
    switch (senderRole) {
      case 'me':
        return 'You';
      case 'vendor':
        return 'Vendor';
      case 'buyer':
        return 'Buyer';
      default:
        return 'Unknown';
    }
  };

  const getParticipantName = (thread: ChatThread) => {
    // Extract participant names from thread name or use default
    return thread.name || 'Chat';
  };

  const isMyMessage = (message: ChatMessage) => {
    // Strategy 1: Check if we've explicitly tracked this message as ours
    if (myMessageIds.has(message.id)) {
      return true;
    }
    
    // Strategy 2: Check if the sender ACS ID matches our session ACS ID
    if (mySessionAcsId && message.senderAcsId === mySessionAcsId) {
      setMyMessageIds(prev => new Set([...prev, message.id]));
      return true;
    }
    
    // Strategy 3: Check if this message matches any pending sent messages
    // Only use this strategy for very recent messages (within last 10 seconds)
    const messageTime = message.createdAt ? new Date(message.createdAt).getTime() : Date.now();
    const isRecent = Date.now() - messageTime <= 10000; // Only check recent messages
    
    if (isRecent) {
      for (const [content, sentAt] of sentMessageTracker.entries()) {
        if (message.content.trim() === content.trim()) {
          const timeDiff = Math.abs(messageTime - sentAt);
          
          if (timeDiff <= 2000) { // Reduced tolerance to 2 seconds
            setMyMessageIds(prev => new Set([...prev, message.id]));
            if (message.senderAcsId && !mySessionAcsId) {
              setMySessionAcsId(message.senderAcsId);
            }
            return true;
          }
        }
      }
    }
    
    // Strategy 4: Direct ACS ID match for current session only
    if (message.senderAcsId && acsUserId && message.senderAcsId === acsUserId) {
      setMyMessageIds(prev => new Set([...prev, message.id]));
      return true;
    }
    
    return false;
  };



  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Initializing chat service...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-red-600">Chat Service Error</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        
        {/* Chat List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Chats
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={refreshThreads}
                disabled={isLoadingThreads}
              >
                <RefreshCw className={`h-4 w-4 ${isLoadingThreads ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search chats..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-350px)]">
              {isLoadingThreads ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : filteredChatThreads.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {searchTerm ? 'No chats found' : 'No chats yet'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredChatThreads.map((thread) => (
                    <motion.div
                      key={thread.chatThreadId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-4 cursor-pointer hover:bg-muted transition-colors ${
                        selectedChatId === thread.chatThreadId ? 'bg-muted border-r-2 border-primary' : ''
                      }`}
                      onClick={() => {
                        setSelectedChatId(thread.chatThreadId);
                        setCurrentChat(thread.chatThreadId);
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {getParticipantName(thread).split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium truncate">
                              {getParticipantName(thread)}
                            </h3>
                            <span className="text-xs text-muted-foreground">
                              {formatMessageTime(thread.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {thread.participants.length} participants
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedChatId ? (
            <>
              {/* Chat Header */}
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
                        {selectedChatId ? 'CH' : ''}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">
                        {filteredChatThreads.find(t => t.chatThreadId === selectedChatId)?.name || 'Chat'}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {filteredChatThreads.find(t => t.chatThreadId === selectedChatId)?.participants.length || 0} participants
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2"></div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-0">
                <ScrollArea className="h-[calc(100vh-450px)] p-4">

                  
                  {isLoadingMessages ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : !hasValidACSToken || !acsUserId ? (
                    <div className="text-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                      <p className="text-muted-foreground">Loading chat credentials...</p>
                    </div>
                  ) : sortedMessages.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <AnimatePresence>
                        {sortedMessages.map((message, index) => {
                          const isMe = isMyMessage(message);
                          const senderLabel = getSenderLabel(message);
                          const showTime = index === 0 || 
                            sortedMessages[index - 1].senderAcsId !== message.senderAcsId;

                          return (
                            <motion.div
                              key={message.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -20 }}
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[70%] ${isMe ? 'order-2' : 'order-1'}`}>
                                {showTime && (
                                  <div className={`flex items-center gap-2 mb-2 ${isMe ? 'justify-end' : 'justify-start'}`}>                                    {!isMe && (
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className="text-xs">
                                          {senderLabel === 'Buyer' ? 'B' : 'V'}
                                        </AvatarFallback>
                                      </Avatar>
                                    )}
                                    <span className="text-xs text-muted-foreground">
                                      {senderLabel}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatMessageTime(message.createdAt)}
                                    </span>
                                  </div>
                                )}
                                
                                <div
                                  className={`rounded-lg px-4 py-2 ${
                                    isMe
                                      ? 'bg-primary text-primary-foreground'
                                      : 'bg-muted'
                                  }`}
                                >
                                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                </div>
                                
                                {isMe && (
                                  <div className="flex justify-end mt-1">
                                    <CheckCheck className="h-3 w-3 text-muted-foreground" />
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex items-center gap-2">
                  <Input
                    ref={messageInputRef}
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={isSending}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || isSending}
                    size="sm"
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            /* No Chat Selected */
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select a chat to start messaging</h3>
                <p className="text-muted-foreground">
                  Choose a conversation from the list to view messages
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ChatPage;
