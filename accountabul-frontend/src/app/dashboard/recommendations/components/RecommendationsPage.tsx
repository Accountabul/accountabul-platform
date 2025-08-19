"use client";
import React, { useState, useEffect } from 'react';
import { Loader2, MapPin, Building, Users, Trophy, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useSearchParams } from 'next/navigation';
import { API_BASE_URL, TENANT_ID } from '@/app/auth/useSupabaseAuth';
import { getApiHeaders } from '@/config/api';


interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
}

interface ArchitectureFirm {
  id: number;
  name: string;
  description: string;
  location: string;
  specialties: string[];
  projectsCompleted: number;
  established: number;
  teamSize: number;
  awards: number;
}

const architectureFirms = [
  {
    id: 1,
    name: "Modern Design Studios",
    description: "Award-winning architectural firm specializing in sustainable modern designs with over 20 years of experience.",
    location: "New York, NY",
    specialties: ["Modern", "Sustainable", "Commercial"],
    projectsCompleted: 150,
    established: 2003,
    teamSize: 45,
    awards: 12
  },
  {
    id: 2,
    name: "Heritage Architects",
    description: "Boutique architectural practice focused on historical renovations and traditional residential designs.",
    location: "Boston, MA",
    specialties: ["Traditional", "Renovation", "Residential"],
    projectsCompleted: 200,
    established: 1995,
    teamSize: 30,
    awards: 8
  },
  {
    id: 3,
    name: "Future Space Design",
    description: "Innovative architectural firm pushing boundaries with cutting-edge commercial and industrial designs.",
    location: "San Francisco, CA",
    specialties: ["Contemporary", "Industrial", "Commercial"],
    projectsCompleted: 120,
    established: 2010,
    teamSize: 25,
    awards: 5
  },
  {
    id: 4,
    name: "Urban Landscape Architects",
    description: "Specializing in urban planning and sustainable city development with a focus on green spaces.",
    location: "Chicago, IL",
    specialties: ["Urban Planning", "Landscape", "Sustainable"],
    projectsCompleted: 180,
    established: 2000,
    teamSize: 40,
    awards: 15
  },
  {
    id: 5,
    name: "Coastal Creators",
    description: "Expert architects in waterfront properties and coastal development with innovative climate-resilient designs.",
    location: "Miami, FL",
    specialties: ["Waterfront", "Residential", "Resort"],
    projectsCompleted: 90,
    established: 2012,
    teamSize: 20,
    awards: 6
  },
  {
    id: 6,
    name: "Mountain Peak Design",
    description: "Specialized in mountain homes and alpine architecture with a focus on environmental integration.",
    location: "Denver, CO",
    specialties: ["Mountain", "Residential", "Eco-friendly"],
    projectsCompleted: 75,
    established: 2015,
    teamSize: 15,
    awards: 4
  },
  {
    id: 7,
    name: "Innovation Architecture Group",
    description: "Leading experts in parametric design and computational architecture for complex structures.",
    location: "Seattle, WA",
    specialties: ["Parametric", "Digital", "Commercial"],
    projectsCompleted: 95,
    established: 2008,
    teamSize: 35,
    awards: 10
  }
];

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const StatBadge: React.FC<{
  icon: React.ReactNode;
  value: number;
  label: string;
}> = ({ icon, value, label }) => (
  <div className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg text-sm shadow-sm hover:shadow transition-shadow duration-200">
    {icon}
    <span className="font-semibold">{value}</span>
    <span className="text-gray-600">{label}</span>
  </div>
);

// Service card component for API data
const ServiceCard: React.FC<{ service: Service }> = ({ service }) => (
  <motion.div
    variants={fadeInUp}
    whileHover={{ y: -5 }}
    transition={{ duration: 0.2 }}
  >
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-none shadow-md">
      <div className="grid md:grid-cols-3 gap-8 p-8">
        <div className="md:col-span-1">
          <div className="aspect-square bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform duration-300 hover:scale-105">
            <Building className="w-16 h-16 text-white" />
          </div>
        </div>
        
        <div className="md:col-span-2 space-y-5">
          <div>
            <h3 className="text-2xl font-medium text-gray-800 mb-2">{service.name}</h3>
            <div className="flex items-center text-gray-600 mb-4">
              <MapPin className="w-4 h-4 mr-2 text-blue-500" />
              <span className="font-light">{service.category}</span>
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed">{service.description}</p>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
              {service.type}
            </span>
          </div>
        </div>
      </div>
    </Card>
  </motion.div>
);

// Architecture firm card component for dummy data
const FirmCard: React.FC<{ firm: ArchitectureFirm }> = ({ firm }) => (
  <motion.div
    variants={fadeInUp}
    whileHover={{ y: -5 }}
    transition={{ duration: 0.2 }}
  >
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-none shadow-md">
      <div className="grid md:grid-cols-3 gap-8 p-8">
        <div className="md:col-span-1">
          <div className="aspect-square bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform duration-300 hover:scale-105">
            <Building className="w-16 h-16 text-white" />
          </div>
        </div>
        
        <div className="md:col-span-2 space-y-5">
          <div>
            <h3 className="text-2xl font-medium text-gray-800 mb-2">{firm.name}</h3>
            <div className="flex items-center text-gray-600 mb-4">
              <MapPin className="w-4 h-4 mr-2 text-blue-500" />
              <span className="font-light">{firm.location}</span>
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed">{firm.description}</p>

          <div className="flex flex-wrap gap-2 mb-6">
            {firm.specialties.map((specialty) => (
              <span 
                key={specialty}
                className="px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium"
              >
                {specialty}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <StatBadge
              icon={<Trophy className="w-4 h-4 text-amber-500" />}
              value={firm.awards}
              label="Awards"
            />
            <StatBadge 
              icon={<Users className="w-4 h-4 text-blue-500" />}
              value={firm.teamSize}
              label="Team"
            />
            <StatBadge 
              icon={<Calendar className="w-4 h-4 text-green-500" />}
              value={firm.established}
              label="Est."
            />
          </div>
        </div>
      </div>
    </Card>
  </motion.div>
);

const RecommendationsPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const params = useSearchParams();
  const category = params.get('category');

  useEffect(() => {
    const fetchServices = async () => {
      if (category) {
        setLoading(true);
        setError(null);
        const headers = await getApiHeaders();
        
        try {
          const response = await fetch(
            `${API_BASE_URL}/services/?tenant_id=${TENANT_ID}&category_id=${category}`,
            { headers: headers }
          );
          
          if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
          }
          
          const responseData = await response.json();
          
          if (responseData.errors) {
            throw new Error(responseData.errors);
          }
          
          setServices(responseData.data.results);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to fetch services');
          console.error('Error fetching services:', err);
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchServices();
  }, [category]);

  // Determine title based on data source
  const pageTitle = category ? "Explore Our Services" : "Discover Excellence in Architecture";
  const pageDescription = category 
    ? "Browse our selection of services tailored to meet your specific needs."
    : "Explore our curated selection of leading architecture firms, each bringing unique expertise and vision to their projects.";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-indigo-50">
      <div className="container mx-auto py-16 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-20"
        >
          <h1 className="text-5xl font-bold text-gray-800 mb-6 tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              {pageTitle}
            </span>
          </h1>
          <p className="text-gray-600 text-xl max-w-3xl mx-auto font-light leading-relaxed">
            {pageDescription}
          </p>
        </motion.div>
        
        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            <span className="ml-6 text-xl text-gray-600 font-light">Loading services...</span>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-8 py-6 rounded-lg max-w-3xl mx-auto shadow-md">
            <h3 className="font-medium text-lg mb-2">Error loading services</h3>
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Content based on params */}
        {!loading && !error && (
          <motion.div 
            className="grid grid-cols-1 gap-10 max-w-6xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {category ? (
              // API data
              services.length > 0 ? (
                services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))
              ) : (
                <div className="text-center py-16 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100 p-10">
                  <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-400 mb-2">No services found</h3>
                  <p className="text-gray-500">No services are available for this category at the moment.</p>
                </div>
              )
            ) : (
              // Dummy data
              architectureFirms.map((firm) => (
                <FirmCard key={firm.id} firm={firm} />
              ))
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RecommendationsPage;