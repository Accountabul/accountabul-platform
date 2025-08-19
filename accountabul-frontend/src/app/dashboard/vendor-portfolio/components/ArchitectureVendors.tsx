"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Share,
  Mail,
  Phone,
  Globe,
  MapPin,
  Star,
  Users,
  Copy,
  Check,
  Linkedin,
  TwitchIcon,
  Facebook,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { API_BASE_URL, getUserRoleData, TENANT_ID } from "@/app/auth/useSupabaseAuth";
import Image from "next/image";
import ProjectDetailView from "@/components/common/ProjectDetailView";
import ServiceDetailView from "@/components/common/ServiceDetailView";
import { getApiHeaders } from "@/config/api";

// Type definitions kept as is
export interface User {
  id: string;
  tenantId: string;
  isdeleted: boolean;
  createdAt: string;
  updatedAt: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string | null;
  authId: string;
  isActive: boolean;
  tenant: string;
}

export interface Vendor {
  id: string;
  user: User;
  isdeleted: boolean;
  createdAt: string;
  updatedAt: string;
  coverImage: string | null;
  profileImage: string | null;
  companyName: string | null;
  companyLocation: string | null;
  companyDescription: string | null;
  companyWebsite: string | null;
  teamSize: number | null;
  rating: number;
  acsUserId: string | null;
  isActive: boolean;
  tenant: string;
}

export interface Category {
  id: string;
  name: string;
  formgroup: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  vendor: string;
  category: Category;
  isActive: boolean;
  copiedFrom: string | null;
  createdAt: string;
  updatedAt: string;
  media: { id: string; mediaType: string; mediaUrl: string }[];
}

export interface Project {
  id: string;
  vendor: Vendor;
  isdeleted: boolean;
  createdAt: string;
  updatedAt: string;
  title: string;
  isFeatured: boolean;
  description: string;
  imageUrls: string[];
  videoUrls: string[];
  coverImage: string;
  tenant: string;
  media: { id: string; mediaType: string; mediaUrl: string }[];
}

export interface VendorData {
  vendor: Vendor;
  services: Service[];
  projects: Project[];
}

export default function VendorPortfolio() {
  const [vendorData, setVendorData] = useState<VendorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);

  useEffect(() => {
    const fetchVendorPortfolio = async () => {
      try {
        // Get vendor data from auth context
        const userData = getUserRoleData();

        const headers = await getApiHeaders();

        // Improved error handling for missing vendor ID
        if (!userData || !userData.vendor || !userData.vendor.id) {
          console.error("Vendor data missing:", userData);
          throw new Error("Vendor ID not found in user data");
        }

        // Fetch vendor portfolio data
        const response = await fetch(
          `${API_BASE_URL}/vendorportfolio/${userData.vendor.id}/?tenant_id=${TENANT_ID}`,
          { headers: headers }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error("API response not OK:", response.status, errorText);
          throw new Error(
            `Failed to fetch vendor portfolio: ${response.statusText}`
          );
        }

        // Parse response data
        const responseData = await response.json();

        // Check if data is in the expected format (sometimes APIs wrap the data)
        const data: VendorData = responseData.data || responseData;

        // Extra validation for required properties
        if (!data || !data.vendor) {
          console.error("Invalid data structure:", data);
          throw new Error("Received data does not contain vendor information");
        }

        // Ensure services array exists
        const services = Array.isArray(data.services) ? data.services : [];

        // Ensure projects array exists
        const projects = Array.isArray(data.projects) ? data.projects : [];

        // Process media for services
        services.forEach((service) => {
          if (!service.media) service.media = [];
        });

        // Process media for projects and create imageUrls and videoUrls
        projects.forEach((project) => {
          // Ensure media array exists
          if (!project.media) project.media = [];

          // Create imageUrls and videoUrls arrays
          project.imageUrls = project.media
            .filter((media) => media.mediaType === "image")
            .map((media) => media.mediaUrl);

          project.videoUrls = project.media
            .filter((media) => media.mediaType === "video")
            .map((media) => media.mediaUrl);

          // Ensure there's at least one image for the project gallery
          if (project.imageUrls.length === 0 && project.coverImage) {
            project.imageUrls = [project.coverImage];
          }
        });

        // Update state with processed data
        setVendorData({
          vendor: data.vendor,
          services,
          projects,
        });

        console.log("Vendor data loaded successfully:", data);
      } catch (err) {
        console.error("Error fetching vendor data:", err);
        setError(
          err instanceof Error ? err.message : "An unknown error occurred"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVendorPortfolio();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading vendor portfolio...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-red-600 text-xl mb-2">Error Loading Portfolio</div>
        <div className="text-gray-700">{error}</div>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!vendorData || !vendorData.vendor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-xl mb-2">No vendor data available</div>
        <div className="text-gray-700">
          Your vendor profile may not be set up correctly. Please contact
          support if this issue persists.
        </div>
      </div>
    );
  }

  const { vendor, services, projects } = vendorData;

  const handleCopyProfileLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/portfolio?id=${vendor.id}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewProject = (project: Project) => {
    setActiveProjectId(project.id);
  };

  const handleCloseProjectDetail = () => {
    setActiveProjectId(null);
  };

  const handleViewService = (service: Service) => {
    setActiveServiceId(service.id);
  };

  const handleCloseServiceDetail = () => {
    setActiveServiceId(null);
  };

  return (
    <div className="min-h-screen mx-auto bg-zinc-50">
      {/* Hero Section with Cover Image */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <Image
            src={
              vendor?.coverImage ||
              "https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=2070&auto=format&fit=crop"
            }
            width={300}
            height={300}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </motion.div>

        <div className="absolute bottom-8 left-8 md:left-16 flex items-end">
          <motion.div
            className="relative"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Image
              src={
                vendor?.profileImage ||
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop"
              }
              width={300}
              height={300}
              alt={vendor?.companyName || vendor?.user?.name || "Vendor"}
              className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white object-cover"
            />
          </motion.div>

          <motion.div
            className="ml-4 text-white"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <h1 className="text-2xl md:text-3xl font-bold">
              {vendor.companyName || vendor.user.name}
            </h1>
            <div className="flex items-center mt-1">
              <MapPin size={16} className="mr-1" />
              <span className="text-sm">
                {vendor.companyLocation || "Location not specified"}
              </span>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="absolute top-6 right-6 flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-white hover:bg-gray-100"
              >
                <Share size={16} className="mr-2" /> Share Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Share this profile</DialogTitle>
              </DialogHeader>
              <div className="flex items-center space-x-2 mt-4">
                <div className="grid flex-1 gap-2">
                  <input
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={`${window.location.origin}/portfolio?id=${vendor.id}`}
                    readOnly
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="px-3"
                  onClick={handleCopyProfileLink}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span className="sr-only">Copy</span>
                </Button>
              </div>

              {copied && (
                <Alert className="mt-4 bg-green-50 border-green-200">
                  <AlertDescription className="text-green-600">
                    Copied to clipboard!
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex justify-center space-x-4 mt-6">
                <Button variant="outline" size="icon">
                  <Facebook />
                </Button>
                <Button variant="outline" size="icon">
                  <TwitchIcon />
                </Button>
                <Button variant="outline" size="icon">
                  <Linkedin className="text-blue-500" />
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Company Info */}
          <div className="lg:col-span-1">
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-xl font-bold mb-4">About</h2>
                  <p className="text-gray-700 mb-6">
                    {vendor.companyDescription || "No description available."}
                  </p>

                  <div className="space-y-4">
                    {vendor.user.email && (
                      <div className="flex items-center">
                        <Mail className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="text-sm font-medium">
                            {vendor.user.email}
                          </p>
                        </div>
                      </div>
                    )}

                    {vendor.user.phoneNumber && (
                      <div className="flex items-center">
                        <Phone className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Phone</p>
                          <p className="text-sm font-medium">
                            {vendor.user.phoneNumber}
                          </p>
                        </div>
                      </div>
                    )}

                    {vendor.companyWebsite && (
                      <div className="flex items-center">
                        <Globe className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Website</p>
                          <a
                            href={vendor.companyWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-blue-600 hover:underline"
                          >
                            {vendor.companyWebsite}
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center">
                      <Users className="h-5 w-5 text-gray-500 mr-3" />
                      <div>
                        <p className="text-sm text-gray-500">Team Size</p>
                        <p className="text-sm font-medium">
                          {vendor.teamSize !== null
                            ? vendor.teamSize
                            : "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <Star className="h-5 w-5 text-yellow-500 mr-3" />
                      <div>
                        <p className="text-sm text-gray-500">Rating</p>
                        <div className="flex items-center">
                          <p className="text-sm font-medium">
                            {typeof vendor.rating === "number"
                              ? vendor.rating.toFixed(1)
                              : "N/A"}
                          </p>
                          {typeof vendor.rating === "number" && (
                            <div className="flex ml-2">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  className={
                                    i < Math.floor(vendor.rating)
                                      ? "fill-yellow-500 text-yellow-500"
                                      : "text-gray-300"
                                  }
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-xl font-bold mb-4">Services</h2>
                  {services && services.length > 0 ? (
                    <div className="space-y-4">
                      {services.map((service) => (
                        <div
                          key={service.id}
                          className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{service.name}</h3>
                              {service.category && (
                                <Badge
                                  variant="outline"
                                  className="mt-1 text-xs"
                                >
                                  {service.category.name}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mt-2">
                            {service.description}
                          </p>
                          {service.media && service.media.length > 0 && (
                            <div className="mt-2 flex space-x-2">
                              <button
                                onClick={() => handleViewService(service)}
                                className="text-blue-600 underline text-sm"
                              >
                                View Media
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No services listed yet.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Projects */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Tabs defaultValue="all" className="mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Projects</h2>
                  <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="featured">Featured</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="all" className="mt-0">
                  {projects && projects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {projects.map((project) => (
                        <motion.div
                          key={project.id}
                          className="group cursor-pointer"
                          whileHover={{ y: -5 }}
                          onClick={() => handleViewProject(project)}
                        >
                          <Card className="overflow-hidden border-0 h-[350px] shadow-md hover:shadow-xl transition-shadow">
                            <div className="relative h-60">
                              <Image
                                width={300}
                                height={300}
                                src={
                                  project.coverImage ||
                                  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop"
                                }
                                alt={project.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              {project.isFeatured && (
                                <Badge className="absolute top-4 right-4 bg-white text-black">
                                  Featured
                                </Badge>
                              )}
                            </div>
                            <CardContent className="p-4">
                              <h3 className="text-lg font-bold mb-2">
                                {project.title}
                              </h3>
                              <p className="text-gray-600 text-sm line-clamp-2">
                                {project.description.slice(0,40)}...
                              </p>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-gray-500">
                        No projects available yet.
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="featured" className="mt-0">
                  {projects &&
                  projects.filter((p) => p.isFeatured).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {projects
                        .filter((project) => project.isFeatured)
                        .map((project) => (
                          <motion.div
                            key={project.id}
                            className="group cursor-pointer"
                            whileHover={{ y: -5 }}
                            onClick={() => handleViewProject(project)}
                          >
                            <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-shadow">
                              <div className="relative h-60">
                                <Image
                                  width={300}
                                  height={300}
                                  src={
                                    project.coverImage ||
                                    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop"
                                  }
                                  alt={project.title}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <Badge className="absolute top-4 right-4 bg-white text-black">
                                  Featured
                                </Badge>
                              </div>
                              <CardContent className="p-4">
                                <h3 className="text-lg font-bold mb-2">
                                  {project.title}
                                </h3>
                                <p className="text-gray-600 text-sm line-clamp-2">
                                  {project.description}
                                </p>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-gray-500">
                        No featured projects available.
                      </p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Project Modal */}
      {activeProjectId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-h-[550px] max-w-3xl overflow-y-scroll">
            <ProjectDetailView
              projectId={activeProjectId}
              onClose={handleCloseProjectDetail}
            />
          </div>
        </div>
      )}

      {/* Service Modal */}
      {activeServiceId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-h-[550px] max-w-3xl overflow-y-scroll">
            <ServiceDetailView
              serviceId={activeServiceId}
              onClose={handleCloseServiceDetail}
            />
          </div>
        </div>
      )}
    </div>
  );
}
