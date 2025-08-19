'use client'
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Home,
  Search,
  MessageCircle,
  FileText,
  ArrowRight
} from 'lucide-react';

const BuyerDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Dashboard Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Welcome to Your Architectural Journey</h1>
          <p className="text-gray-600 mt-2">Find your perfect architectural solution in just a few steps</p>
        </div>

        {/* Welcome Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
            <CardDescription>Your simple path to architectural services</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-blue-100 p-4 rounded-full mb-4">
                  <Search className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="font-medium mb-2">1. Find an Architect</h3>
                <p className="text-sm text-gray-500">Browse our curated list of professional architects</p>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="bg-green-100 p-4 rounded-full mb-4">
                  <MessageCircle className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="font-medium mb-2">2. Schedule Consultation</h3>
                <p className="text-sm text-gray-500">Connect with architects for your project needs</p>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="bg-purple-100 p-4 rounded-full mb-4">
                  <FileText className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="font-medium mb-2">3. Start Your Project</h3>
                <p className="text-sm text-gray-500">Begin your architectural journey with confidence</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>Ready to Get Started?</CardTitle>
            <CardDescription>Take the first step towards your dream project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-center">
                <div className="flex items-center">
                  <Home className="w-5 h-5 text-blue-500 mr-3" />
                  <div>
                    <h3 className="font-medium">Residential Project</h3>
                    <p className="text-sm text-gray-500">Home designs, renovations, and improvements</p>
                  </div>
                </div>
                <Button className="flex items-center">
                  Explore
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
              
              <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-center">
                <div className="flex items-center">
                  <FileText className="w-5 h-5 text-green-500 mr-3" />
                  <div>
                    <h3 className="font-medium">Commercial Project</h3>
                    <p className="text-sm text-gray-500">Office spaces, retail, and business environments</p>
                  </div>
                </div>
                <Button className="flex items-center">
                  Explore
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
              
              <div className="bg-gray-100 p-4 rounded-lg flex justify-between items-center">
                <div className="flex items-center">
                  <MessageCircle className="w-5 h-5 text-purple-500 mr-3" />
                  <div>
                    <h3 className="font-medium">Consultation Only</h3>
                    <p className="text-sm text-gray-500">Get expert advice for your specific needs</p>
                  </div>
                </div>
                <Button className="flex items-center">
                  Explore
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Button size="lg" className="px-8">
                Find Architects Now
              </Button>
              <p className="text-xs text-gray-500 mt-2">No commitment required to browse</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BuyerDashboard;