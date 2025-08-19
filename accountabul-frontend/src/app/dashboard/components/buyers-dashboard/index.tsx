'use client'
import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building, Coffee, FileText, HelpCircle } from 'lucide-react';

const ArchitectVendorDashboard = () => {
  const [activeTab, setActiveTab] = useState("welcome");

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl m-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Vendor Portal</h1>
          <p className="text-gray-600 mt-2">Your simplified dashboard for managing architectural services</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
            <TabsTrigger value="welcome">Welcome</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="welcome">
            <Card>
              <CardHeader>
                <CardTitle className="text-center">Welcome to the Vendor Portal</CardTitle>
                <CardDescription className="text-center">
                  Everything you need to manage your partnership with us
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Building className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-medium">How It Works</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    {[
                      { 
                        step: 1, 
                        title: "Submit Details", 
                        description: "Register your services and capabilities through the portal." 
                      },
                      { 
                        step: 2, 
                        title: "Get Matched", 
                        description: "We'll connect you with projects that match your expertise." 
                      },
                      { 
                        step: 3, 
                        title: "Collaborate", 
                        description: "Work directly with clients through our simplified system." 
                      }
                    ].map((item) => (
                      <div key={item.step} className="p-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="font-semibold">{item.step}</span>
                        </div>
                        <h4 className="font-medium mb-2">{item.title}</h4>
                        <p className="text-gray-600 text-sm">{item.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-center pt-4">
                    <Button onClick={() => setActiveTab("projects")}>
                      Get Started
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle>Your Projects</CardTitle>
                <CardDescription>Current and upcoming collaborations</CardDescription>
              </CardHeader>
              <CardContent>
                {[1, 2, 3].length > 0 ? (
                  <div className="space-y-4">
                    {[
                      { 
                        id: 1, 
                        name: "Office Renovation", 
                        client: "ABC Corp",
                        status: "Active"
                      },
                      { 
                        id: 2, 
                        name: "Residential Design", 
                        client: "Smith Family",
                        status: "Pending"
                      }
                    ].map((project) => (
                      <div
                        key={project.id}
                        className="p-4 bg-white rounded-lg border flex justify-between items-center"
                      >
                        <div>
                          <h3 className="font-medium">{project.name}</h3>
                          <p className="text-sm text-gray-600">{project.client}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`text-sm px-2 py-1 rounded-full ${
                            project.status === 'Active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {project.status}
                          </span>
                          <Button variant="outline" size="sm">View</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                    <p className="text-gray-600 mb-6">
                      Complete your profile to start receiving project matches
                    </p>
                    <Button>Complete Profile</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resources">
            <Card>
              <CardHeader>
                <CardTitle>Resources & Support</CardTitle>
                <CardDescription>Helpful information to get you started</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      title: "Vendor Guidelines",
                      description: "Learn about our requirements and best practices",
                      icon: <FileText className="w-5 h-5" />
                    },
                    {
                      title: "FAQs",
                      description: "Answers to commonly asked questions",
                      icon: <HelpCircle className="w-5 h-5" />
                    },
                    {
                      title: "Contact Support",
                      description: "Get help from our support team",
                      icon: <Coffee className="w-5 h-5" />
                    },
                    {
                      title: "Training Resources",
                      description: "Access tutorials and educational materials",
                      icon: <FileText className="w-5 h-5" />
                    }
                  ].map((resource, index) => (
                    <Card key={index} className="overflow-hidden">
                      <div className="p-4 flex items-start space-x-4">
                        <div className="bg-blue-50 p-2 rounded-md">
                          {resource.icon}
                        </div>
                        <div>
                          <h3 className="font-medium">{resource.title}</h3>
                          <p className="text-sm text-gray-600">{resource.description}</p>
                          <Button variant="link" className="text-blue-600 p-0 h-auto mt-1">
                            Learn more
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                <div className="bg-blue-50 p-6 rounded-lg text-center">
                  <h3 className="font-medium mb-2">Need additional help?</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Our support team is available Monday to Friday, 9am-5pm
                  </p>
                  <Button variant="outline">Contact Support</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ArchitectVendorDashboard;