"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Building2, Home, Users, ArrowRight, CheckCircle2, Mail} from "lucide-react";
import { useSimpleAuth } from "@/app/auth/useSupabaseAuth";

// Define TypeScript interfaces
interface RoleOption {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
}

const RoleSelectionPage = () => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const { signup, isLoading, isAuthenticated } = useSimpleAuth();
  const [signupStep, setSignupStep] = useState<'role' | 'form' | 'verification'>('role');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Debug logging to track authentication state
  useEffect(() => {
    console.log("RoleSelectionPage: Auth state -", isAuthenticated ? "Authenticated" : "Not authenticated");
  }, [isAuthenticated]);

  useEffect(() => {
    // If user is already authenticated, redirect to dashboard
    if (isAuthenticated) {
      console.log("User is authenticated, redirecting to dashboard");
      window.location.href = "/dashboard";
    }
  }, [isAuthenticated]);

  const roleOptions: RoleOption[] = [
    {
      id: "vendor",
      title: "I'm an Architect/Firm",
      description: "Showcase your portfolio, connect with clients, and grow your architectural practice.",
      icon: Building2,
      bgColor: "from-blue-500 to-indigo-600",
      iconColor: "text-blue-500",
    },
    {
      id: "buyer",
      title: "I'm Looking for an Architect",
      description: "Find the perfect architect for your project, from residential to commercial designs.",
      icon: Home,
      bgColor: "from-purple-500 to-pink-600",
      iconColor: "text-purple-500",
    },
    {
      id: "both",
      title: "I'm Both",
      description: "Access both client and architect features. Perfect for professionals who also need architectural services.",
      icon: Users,
      bgColor: "from-emerald-500 to-teal-600",
      iconColor: "text-emerald-500",
    },
  ];
  const selectRole = (role: string) => {
    setSelectedRole(role);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
      if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (selectedRole && signupStep === 'role') {
      localStorage.setItem("role", selectedRole);
      setSignupStep('form');
    }
  };

  const handleSignup = async () => {
    if (!validateForm()) return;
    
    try {
      console.log("Starting signup process with role:", selectedRole);
      
      // Store selected role in localStorage (already stored when user continues)
      console.log("Role stored in localStorage:", localStorage.getItem("role"));
      
      // Prepare user metadata
      const userData = {
        name: formData.name.trim(),
        phone_number: formData.phone.trim(),
        full_name: formData.name.trim()
      };
      
      // Call signup function with email, password, and metadata
      const user = await signup(formData.email, formData.password, userData);
      
      if (user && !user.email_confirmed_at) {
        // User needs to verify email
        setSignupStep('verification');
      }
      
      console.log("Signup completed", user);
    } catch (error) {
      console.error("Signup failed:", error);
      localStorage.removeItem("role");
      
      // Show error to user
      setErrors({ 
        general: error instanceof Error ? error.message : 'Signup failed. Please try again.' 
      });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.15
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        duration: 0.6
      }
    }
  };

  return (
    <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen overflow-hidden">
      {/* Abstract shape backgrounds */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-to-br from-indigo-200/30 to-blue-300/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-purple-200/20 to-pink-300/10 rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4" />
      
      <div className="relative w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          className="max-w-5xl w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >          {/* Simple header with visual indicators */}
          <motion.div
            className="text-center mb-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              className="flex items-center justify-center space-x-2 bg-white shadow-md rounded-full py-3 px-6 mx-auto w-auto"
              variants={itemVariants}
            >
              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                signupStep === 'role' ? 'bg-indigo-600 text-white' : 'bg-green-500 text-white'
              }`}>
                {signupStep === 'role' ? '1' : '✓'}
              </div>
              <div className={`font-semibold ${signupStep === 'role' ? 'text-gray-800' : 'text-green-600'}`}>
                Select Role
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                signupStep === 'form' ? 'bg-indigo-600 text-white' : 
                signupStep === 'verification' ? 'bg-green-500 text-white' :
                'bg-gray-200 text-gray-500'
              }`}>
                {signupStep === 'verification' ? '✓' : '2'}
              </div>
              <div className={`${
                signupStep === 'form' ? 'text-gray-800 font-semibold' : 
                signupStep === 'verification' ? 'text-green-600 font-semibold' :
                'text-gray-400'
              }`}>
                {signupStep === 'verification' ? 'Verify Email' : 'Complete Signup'}
              </div>
              {signupStep === 'verification' && (
                <>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white font-bold">
                    3
                  </div>
                  <div className="text-gray-800 font-semibold">Verify Email</div>
                </>
              )}
            </motion.div>
          </motion.div>          {/* Step 1: Role Selection */}
          {signupStep === 'role' && (
            <>
              {/* Role Selection with visual indicators */}
              <motion.div 
                className="grid gap-6 md:grid-cols-3 mb-10"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {roleOptions.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.id;
                  
                  return (
                    <motion.div
                      key={role.id}
                      variants={itemVariants}
                      whileHover={{ y: -5, transition: { duration: 0.3 } }}
                    >
                      <Card
                        className={`h-full overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-xl ${
                          isSelected
                            ? "border-2 border-indigo-600 shadow-lg shadow-indigo-100 ring-2 ring-indigo-200"
                            : "border border-gray-200 hover:border-indigo-200"
                        }`}
                        onClick={() => selectRole(role.id)}
                      >
                        {/* Visual selection indicator */}
                        <div className={`h-1 w-full ${isSelected ? `bg-gradient-to-r ${role.bgColor}` : "bg-transparent"}`} />
                        
                        <div className="p-6 flex flex-col items-center text-center relative">
                          <div className="absolute top-0 right-0 mt-2 mr-2">
                            {isSelected ? (
                              <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                              >
                                <div className="bg-indigo-600 text-white rounded-full p-1">
                                  <CheckCircle2 className="h-5 w-5" />
                                </div>
                              </motion.div>
                            ) : (
                              <div className="w-7 h-7 rounded-full border-2 border-dashed border-gray-300"></div>
                            )}
                          </div>
                          
                          <div
                            className={`p-4 rounded-full mb-4 transition-all duration-300 ${
                              isSelected
                                ? `bg-gradient-to-br ${role.bgColor} text-white scale-110`
                                : `bg-gray-100 ${role.iconColor} group-hover:scale-105`
                            }`}
                          >
                            <Icon className="h-8 w-8" />
                          </div>
                          
                          <h3 className="text-lg font-semibold mb-2">{role.title}</h3>
                          <p className="text-gray-600 text-sm flex-1">{role.description}</p>
                          
                          <motion.div 
                            className={`mt-4 w-full py-2 px-3 rounded-lg text-sm font-medium ${
                              isSelected 
                                ? "bg-indigo-100 text-indigo-700" 
                                : "bg-gray-50 text-gray-400"
                            }`}
                          >
                            <div className="flex items-center justify-center space-x-1">
                              {isSelected ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <>
                                  <span className="h-2 w-2 rounded-full bg-gray-300"></span>
                                  <span>Tap to select</span>
                                </>
                              )}
                            </div>
                          </motion.div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Continue Button */}
              <motion.div
                className="flex flex-col items-center justify-center space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <Button
                  size="lg"
                  className={`group relative flex items-center gap-2 px-12 py-6 text-lg font-medium rounded-xl transition-all w-full max-w-md ${
                    selectedRole 
                      ? "bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white shadow-lg shadow-indigo-200/50 hover:shadow-xl hover:shadow-indigo-300/50" 
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={handleContinue}
                  disabled={!selectedRole}
                >
                  <span>Continue</span>
                  <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            </>
          )}

          {/* Step 2: Registration Form */}
          {signupStep === 'form' && (
            <motion.div
              className="max-w-md mx-auto"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Create Your Account</h3>
                  <p className="text-gray-600">Complete your registration as a {
                    selectedRole === 'vendor' ? 'Architect/Firm' :
                    selectedRole === 'buyer' ? 'Client' : 
                    'Professional with both roles'
                  }</p>
                </div>

                <div className="space-y-4">
                  {errors.general && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                      {errors.general}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter your full name"
                      className={errors.name ? 'border-red-500' : ''}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Enter your email"
                      className={errors.email ? 'border-red-500' : ''}
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="Enter your phone number"
                      className={errors.phone ? 'border-red-500' : ''}
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      placeholder="Create a password (min 6 characters)"
                      className={errors.password ? 'border-red-500' : ''}
                    />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                    <Input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      placeholder="Confirm your password"
                      className={errors.confirmPassword ? 'border-red-500' : ''}
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setSignupStep('role')}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleSignup}
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Email Verification */}
          {signupStep === 'verification' && (
            <motion.div
              className="max-w-md mx-auto text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <Card className="p-8">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h3>
                  <p className="text-gray-600">
                    We&apos;ve sent a verification link to <strong>{formData.email}</strong>
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-2">Next steps:</p>
                    <ol className="list-decimal list-inside space-y-1 text-left">
                      <li>Check your email inbox (and spam folder)</li>
                      <li>Click the verification link in the email</li>
                      <li>You&apos;ll be automatically redirected to complete your profile</li>
                    </ol>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = '/'}
                    className="w-full"
                  >
                    Back to Home
                  </Button>
                  <p className="text-xs text-gray-500">
                    Didn&apos;t receive the email? Check your spam folder or contact support.
                  </p>
                </div>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;