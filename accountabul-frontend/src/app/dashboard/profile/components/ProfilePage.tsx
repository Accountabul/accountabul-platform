'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Building2, Mail, Phone, MapPin, User, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone_number?: string;
  address?: string;
  age?: number;
  created_at: string;
  updated_at: string;
}

interface Buyer {
  id: string;
  user: UserProfile;
  acs_user_id?: string;
}

interface Vendor {
  id: string;
  user: UserProfile;
  company_name: string;
  company_location: string;
  company_description: string;
  company_website?: string;
  team_size: number;
  rating: number;
  acs_user_id?: string;
}

// Combined type for profile
type Profile = {
  userProfile: UserProfile;
  type: 'buyer' | 'vendor';
  details: Buyer | Vendor;
};

// Mock data function
const fetchProfileData = async (id: string): Promise<Profile> => {
  // In a real app, you would fetch this data from your API
  // This is mock data based on your Django models
  
  // Example mock user
  const userProfile: UserProfile = {
    id,
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone_number: '+1 (555) 123-4567',
    address: '123 Main St, Anytown, USA',
    age: 32,
    created_at: '2023-01-15T08:30:00Z',
    updated_at: '2023-02-20T14:45:00Z'
  };
  
  // Randomly decide if this is a buyer or vendor for the demo
  const type = Math.random() > 0.5 ? 'buyer' : 'vendor';
  
  if (type === 'buyer') {
    return {
      userProfile,
      type,
      details: {
        id: crypto.randomUUID(),
        user: userProfile,
        acs_user_id: 'ACS' + Math.floor(Math.random() * 10000)
      } as Buyer
    };
  } else {
    return {
      userProfile,
      type,
      details: {
        id: crypto.randomUUID(),
        user: userProfile,
        company_name: 'Acme Corporation',
        company_location: 'New York, NY',
        company_description: 'A leading provider of innovative solutions for businesses of all sizes. Specializing in cloud services, IoT, and digital transformation.',
        company_website: 'https://www.acmecorp.example.com',
        team_size: 45,
        rating: 4.7,
        acs_user_id: 'ACS' + Math.floor(Math.random() * 10000)
      } as Vendor
    };
  }
};

// Animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
};

const cardVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.5, delay: 0.2 }
  }
};

const ProfilePage = () => {
  const router = useRouter();
  const id = 'assms272'
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setLoading(true);
      // Simulate API call
      fetchProfileData(id as string)
        .then(data => {
          setProfile(data);
          setLoading(false);
        })
        .catch(error => {
          console.error('Error fetching profile:', error);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Profile Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Sorry, we couldn&apos;t find the profile you&apos;re looking for.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push('/')}>Go Back</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <motion.div 
      className="container mx-auto py-10 px-4"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
    >
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        variants={cardVariants}
      >
        {/* Profile Summary Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile.userProfile.name}`} />
              <AvatarFallback>{profile.userProfile.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl">{profile.userProfile.name}</CardTitle>
            <CardDescription>
              <Badge variant={profile.type === 'buyer' ? 'default' : 'secondary'} className="mt-2">
                {profile.type === 'buyer' ? 'Buyer' : 'Vendor'}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{profile.userProfile.email}</span>
              </div>
              
              {profile.userProfile.phone_number && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.userProfile.phone_number}</span>
                </div>
              )}
              
              {profile.userProfile.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.userProfile.address}</span>
                </div>
              )}
              
              {profile.userProfile.age && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.userProfile.age} years old</span>
                </div>
              )}
            </div>

            <Separator className="my-6" />
            
            <div className="text-sm text-muted-foreground">
              <p>Member since {new Date(profile.userProfile.created_at).toLocaleDateString()}</p>
              <p>Last updated {new Date(profile.userProfile.updated_at).toLocaleDateString()}</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full">Contact</Button>
          </CardFooter>
        </Card>

        {/* Details Section */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 pt-4">
                {profile.type === 'vendor' && (
                  <motion.div 
                    className="space-y-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        Company Information
                      </h3>
                      <div className="mt-2 grid gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Company Name</h4>
                          <p>{(profile.details as Vendor).company_name}</p>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Location</h4>
                          <p>{(profile.details as Vendor).company_location}</p>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                          <p>{(profile.details as Vendor).company_description}</p>
                        </div>

                        {(profile.details as Vendor).company_website && (
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Website</h4>
                            <a href={(profile.details as Vendor).company_website} 
                               target="_blank" 
                               rel="noopener noreferrer"
                               className="text-blue-600 hover:underline">
                              {(profile.details as Vendor).company_website}
                            </a>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Team Size</h4>
                            <p>{(profile.details as Vendor).team_size} employees</p>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground">Rating</h4>
                            <div className="flex items-center">
                              <span className="mr-2">{(profile.details as Vendor).rating.toFixed(1)}</span>
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {profile.type === 'buyer' && (
                  <motion.div 
                    className="space-y-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Buyer Information
                      </h3>
                      <p className="mt-4 text-muted-foreground">
                        This buyer has been with us since {new Date(profile.userProfile.created_at).toLocaleDateString()}.
                      </p>
                    </div>
                    
                    {(profile.details as Buyer).acs_user_id && (
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-muted-foreground">ACS User ID</h4>
                        <p>{(profile.details as Buyer).acs_user_id}</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="activity">
                <div className="py-4">
                  <p className="text-muted-foreground">No recent activity to display.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default ProfilePage;