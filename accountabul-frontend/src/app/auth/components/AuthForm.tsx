/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { useSupabaseAuth } from '../SupabaseAuthProvider';
import { Eye, EyeOff, Mail, Lock, User, Loader2 } from 'lucide-react';

interface AuthFormProps {
  mode: 'login' | 'signup';
  onSuccess?: () => void;
  onModeChange: (mode: 'login' | 'signup') => void;
}

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  name?: string;
  general?: string;
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onSuccess, onModeChange }) => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const { signIn, signUp, resetPassword } = useSupabaseAuth();

  // Debug effect to track errors state changes
  React.useEffect(() => {
    console.log('[AuthForm] Errors state changed:', errors);
  }, [errors]);

  // Debug effect to track loading state changes
  React.useEffect(() => {
    console.log('[AuthForm] Loading state changed:', loading);
  }, [loading]);

  // Clear errors when switching modes
  React.useEffect(() => {
    setErrors({});
    setMessage(null);
  }, [mode]);

  // Update form data
  const updateFormData = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  // Validate form data
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (mode === 'signup' && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    // Signup-specific validations
    if (mode === 'signup') {
      if (!formData.name.trim()) {
        newErrors.name = 'Full name is required';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, mode]);

  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous messages
    setMessage(null);
    setErrors({});

    // Validate form
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    console.log(`[AuthForm] Starting ${mode} process...`);

    try {
      if (mode === 'signup') {
        console.log('[AuthForm] Calling signUp...');
        const { error } = await signUp(formData.email, formData.password, {
          name: formData.name.trim(),
        });

        if (error) {
          console.log('[AuthForm] Signup error:', error);
          // Handle specific signup errors
          if (error.message.includes('already registered') || 
              error.message.includes('User already registered') ||
              error.message.includes('already been registered') ||
              error.message.includes('duplicate key value') ||
              error.message.includes('User already exists')) {
            setErrors({ general: 'An account with this email already exists. Please sign in instead.' });
          } else {
            setErrors({ general: error.message || 'Signup failed. Please try again.' });
          }
          return;
        }

        console.log('[AuthForm] Signup successful');
        // Success message for signup
        setMessage('Please check your email for a verification link!');
      } else {
        console.log('[AuthForm] Calling signIn...');
        const { error } = await signIn(formData.email, formData.password);

        if (error) {
          console.log('[AuthForm] Login error:', error);
          console.log('[AuthForm] Error message:', error.message);
          console.log('[AuthForm] Error type:', typeof error);
          
          // Handle specific login errors
          const errorMessage = error.message || error.toString() || 'Unknown error';
          
          if (errorMessage.includes('Invalid login credentials') ||
              errorMessage.includes('invalid_credentials')) {
            console.log('[AuthForm] Setting invalid credentials error');
            setErrors({ general: 'Invalid email or password. Please check your credentials and try again.' });
          } else if (errorMessage.includes('Email not confirmed') ||
                     errorMessage.includes('email_not_confirmed')) {
            console.log('[AuthForm] Setting email not confirmed error');
            setErrors({ general: 'Please verify your email address before signing in. Check your inbox for a verification link.' });
          } else if (errorMessage.includes('Too many requests') ||
                     errorMessage.includes('rate_limit')) {
            console.log('[AuthForm] Setting rate limit error');
            setErrors({ general: 'Too many login attempts. Please wait a moment and try again.' });
          } else {
            console.log('[AuthForm] Setting generic error:', errorMessage);
            setErrors({ general: errorMessage || 'Sign in failed. Please try again.' });
          }
          
          console.log('[AuthForm] Errors state updated');
          return;
        }

        console.log('[AuthForm] Login successful, calling onSuccess...');
        // Success - call onSuccess callback
        onSuccess?.();
      }
    } catch (error: any) {
      console.log('[AuthForm] Unexpected error:', error);
      setErrors({ general: error.message || 'An unexpected error occurred. Please try again.' });
    } finally {
      console.log('[AuthForm] Setting loading to false');
      setLoading(false);
    }
  }, [formData, mode, validateForm, signUp, signIn, onSuccess]);

  // Handle password reset
  const handleResetPassword = useCallback(async () => {
    if (!formData.email) {
      setErrors({ email: 'Please enter your email address first' });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const { error } = await resetPassword(formData.email);
      if (error) {
        setErrors({ general: error.message || 'Failed to send reset email' });
      } else {
        setMessage('Password reset email sent! Check your inbox.');
        setShowResetPassword(false);
      }
    } catch (error: any) {
      setErrors({ general: error.message || 'Failed to send reset email' });
    } finally {
      setLoading(false);
    }
  }, [formData.email, resetPassword]);

  // Reset Password Form
  if (showResetPassword) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
          <p className="text-gray-600 mt-2">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {errors.general && (
          <Alert className="mb-4 p-3 text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {errors.general}
          </Alert>
        )}

        {message && (
          <Alert className="mb-4 p-3 text-green-700 bg-green-50 border border-green-200 rounded-lg">
            {message}
          </Alert>
        )}

        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData('email', e.target.value)}
              placeholder="Enter your email"
              className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <Button 
            onClick={handleResetPassword}
            className="w-full bg-blue-600 hover:bg-blue-700" 
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Send Reset Email
          </Button>

          <button
            type="button"
            onClick={() => setShowResetPassword(false)}
            className="w-full text-sm text-gray-600 hover:text-gray-800"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

  // Main Auth Form
  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* General Error */}
        {errors.general && (
          <Alert className="p-3 text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {errors.general}
          </Alert>
        )}

        {/* Fallback Error Display */}
        {errors.general && (
          <div className="p-3 text-red-700 bg-red-50 border border-red-200 rounded-lg">
            <strong>Error:</strong> {errors.general}
          </div>
        )}

        {/* Success Message */}
        {message && (
          <Alert className="p-3 text-green-700 bg-green-50 border border-green-200 rounded-lg">
            {message}
          </Alert>
        )}

        {/* Name Field (Signup only) */}
        {mode === 'signup' && (
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                placeholder="Enter your full name"
                className={`pl-10 ${errors.name ? 'border-red-500' : ''}`}
                required
              />
            </div>
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
        )}

        {/* Email Field */}
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData('email', e.target.value)}
              placeholder="Enter your email"
              className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
              required
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password *
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => updateFormData('password', e.target.value)}
              placeholder="Enter your password"
              className={`pl-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
              required
              minLength={mode === 'signup' ? 6 : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
          {mode === 'signup' && (
            <p className="text-xs text-gray-500">
              Password must be at least 6 characters long
            </p>
          )}
        </div>

        {/* Confirm Password Field (Signup only) */}
        {mode === 'signup' && (
          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                placeholder="Confirm your password"
                className={`pl-10 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5" 
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : null}
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </Button>

        {/* Additional Actions */}
        <div className="space-y-4">
          {mode === 'login' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowResetPassword(true)}
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
              >
                Forgot your password?
              </button>
            </div>
          )}

          <div className="text-center">
            <span className="text-sm text-gray-600">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              type="button"
              onClick={() => onModeChange(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
