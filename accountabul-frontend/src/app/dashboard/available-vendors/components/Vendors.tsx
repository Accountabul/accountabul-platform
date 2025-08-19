"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  MessageCircle, 
  Star, 
  MapPin, 
  Users, 
  Globe, 
  Phone, 
  Mail, 
  Building2,
  Loader2,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { getApiHeaders } from '@/config/api';
import { getEffectiveRole, API_BASE_URL, TENANT_ID } from '@/app/auth/useSupabaseAuth';
import { useChat } from '@/hooks/useChat';
import { useACSToken } from '@/hooks/useACSToken';

// Interfaces
interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  isActive: boolean;
}

interface Vendor {
  id: string;
  user: User;
  coverImage: string | null;
  profileImage: string | null;
  companyName: string | null;
  companyLocation: string | null;
  companyDescription: string | null;
  companyWebsite: string | null;
  teamSize: number | null;
  rating: number;
  acsUserId: string;
  isActive: boolean;
}

interface VendorsResponse {
  count: number;
  results: Vendor[];
  next: string | null;
  previous: string | null;
}

const Vendors: React.FC = () => {
  const router = useRouter();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [isStartingChat, setIsStartingChat] = useState<string | null>(null);

  const { startChat, isReady: isChatReady } = useChat();
  const { hasValidACSToken } = useACSToken();
  const effectiveRole = getEffectiveRole();
  
  // Check if user is buyer (only buyers should see vendors)
  const isBuyer = effectiveRole === 'buyer';

  useEffect(() => {
    if (isBuyer) {
      fetchVendors();
    }
  }, [isBuyer]);

  // Filter vendors based on search and rating
  useEffect(() => {
    let filtered = vendors;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(vendor => 
        vendor.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.companyLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.companyDescription?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Rating filter
    if (selectedRating !== null) {
      filtered = filtered.filter(vendor => Math.floor(vendor.rating) >= selectedRating);
    }

    setFilteredVendors(filtered);
  }, [vendors, searchTerm, selectedRating]);

  const fetchVendors = async () => {
    setIsLoading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/vendors/?tenant_id=${TENANT_ID}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data: { data: VendorsResponse } = await response.json();
      const activeVendors = data.data.results.filter(vendor => 
        vendor.isActive && vendor.user.isActive
      );
      
      setVendors(activeVendors);
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
      toast.error('Error fetching vendors', {
        description: 'Could not load available vendors. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChat = async (vendor: Vendor) => {
    if (!isChatReady || !hasValidACSToken) {
      toast.error('Chat service not ready', {
        description: 'Please wait for the chat service to initialize.',
      });
      return;
    }

    setIsStartingChat(vendor.id);
    
    try {
      const chatThreadId = await startChat(
        [vendor.acsUserId], // Participant ACS IDs
        `Hi ${vendor.user.name}, I'd like to discuss your services.`, // Initial message
        `Chat with ${vendor.user.name}` // Thread name
      );

      if (chatThreadId) {
        toast.success('Chat started successfully!', {
          description: `You can now chat with ${vendor.user.name}`,
        });
        
        // Redirect to chat page
        router.push('/dashboard/chat');
      }
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast.error('Failed to start chat', {
        description: 'Could not initiate chat. Please try again.',
      });
    } finally {
      setIsStartingChat(null);
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Star key={i} className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />
        );
      } else {
        stars.push(
          <Star key={i} className="h-4 w-4 text-gray-300" />
        );
      }
    }

    return stars;
  };

  if (!isBuyer) {
    return (
      <Card className="w-full max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>
            Only buyers can view available vendors. Please ensure you have the correct role.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Available Vendors</h1>
          <p className="text-muted-foreground">
            Find and connect with service providers
          </p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {filteredVendors.length} vendor{filteredVendors.length !== 1 ? 's' : ''} available
        </Badge>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search vendors by name, company, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Rating Filter */}
            <div className="flex gap-2">
              <Button
                variant={selectedRating === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRating(null)}
              >
                All Ratings
              </Button>
              {[4, 3, 2, 1].map((rating) => (
                <Button
                  key={rating}
                  variant={selectedRating === rating ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedRating(rating)}
                  className="flex items-center gap-1"
                >
                  <Star className="h-3 w-3" />
                  {rating}+
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vendors Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>Loading vendors...</span>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            layout
          >
            {filteredVendors.map((vendor) => (
              <motion.div
                key={vendor.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                layout
              >
                <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                  {/* Cover Image */}
                  {vendor.coverImage && (
                    <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-lg"></div>
                  )}

                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={vendor.profileImage || undefined} />
                        <AvatarFallback>
                          {vendor.user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">
                          {vendor.user.name}
                        </CardTitle>
                        {vendor.companyName && (
                          <p className="text-sm text-muted-foreground truncate">
                            {vendor.companyName}
                          </p>
                        )}
                        {/* Rating */}
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex">
                            {renderStars(vendor.rating)}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            ({vendor.rating.toFixed(1)})
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Company Description */}
                    {vendor.companyDescription && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {vendor.companyDescription}
                      </p>
                    )}

                    <Separator />

                    {/* Details */}
                    <div className="space-y-2">
                      {vendor.companyLocation && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{vendor.companyLocation}</span>
                        </div>
                      )}
                      
                      {vendor.teamSize && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{vendor.teamSize} team members</span>
                        </div>
                      )}

                      {vendor.companyWebsite && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Globe className="h-4 w-4" />
                          <a 
                            href={vendor.companyWebsite} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="truncate hover:text-primary"
                          >
                            {vendor.companyWebsite}
                          </a>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span className="truncate">{vendor.user.email}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{vendor.user.phoneNumber}</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleStartChat(vendor)}
                        disabled={isStartingChat === vendor.id || !isChatReady}
                        className="flex-1 flex items-center gap-2"
                      >
                        {isStartingChat === vendor.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <MessageCircle className="h-4 w-4" />
                        )}
                        {isStartingChat === vendor.id ? 'Starting...' : 'Start Chat'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Empty State */}
      {!isLoading && filteredVendors.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No vendors found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedRating !== null
                ? 'Try adjusting your search criteria or filters'
                : 'No vendors are currently available'}
            </p>
            {(searchTerm || selectedRating !== null) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedRating(null);
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Chat Status */}
      {!hasValidACSToken && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-yellow-800">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Initializing chat service...</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Vendors;