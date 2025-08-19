"use client";
import { Button } from '@/components/ui/button';
import NextLink from 'next/link';
import { Menu, User, LogOut } from 'lucide-react';
import React, { useState } from 'react';
import Image from 'next/image';
import genlogo from '../../assests/GenLogo.png';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { useSimpleAuth } from '@/app/auth/useSupabaseAuth';

export const Navbar = () => {  const { isAuthenticated, user, logout } = useSimpleAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const handleLogin = () => {
    router.push('/login');
  };
  const handleSignup = () => {
    router.push('/roles');
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="w-full bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <NextLink href="/" className="flex items-center hover:opacity-80 transition-opacity">
              <Image
                src={genlogo}
                alt="Archiz Logo"
                width={38}  
                height={38}
                className="mr-2"
              />
              <span className="text-2xl font-light tracking-wider text-[#442c2c]">ACCOUNTABL</span>
            </NextLink>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">                <div className="text-sm text-gray-600">
                  Hello, {user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full bg-gray-100">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <NextLink href="/dashboard">Dashboard</NextLink>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} disabled={isLoading}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={handleLogin} 
                  disabled={isLoading}
                  className="mr-2"
                >
                  Login
                </Button>                <Button 
                  className="bg-blue-500 hover:bg-blue-600 text-white" 
                  onClick={handleSignup}
                  disabled={isLoading}
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={toggleMobileMenu}>
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white py-2 px-4 border-t">
          <div className="flex flex-col space-y-2">
            {isAuthenticated ? (
              <>                <div className="text-sm text-gray-600 py-2">
                  Hello, {user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'}
                </div>
                <NextLink href="/profile" className="py-2">
                  Profile
                </NextLink>
                <Button 
                  variant="ghost" 
                  onClick={handleLogout} 
                  disabled={isLoading}
                  className="justify-start pl-0"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={handleLogin} 
                  disabled={isLoading}
                  className="justify-start pl-0"
                >
                  Login
                </Button>                <Button 
                  variant="default" 
                  onClick={handleSignup}
                  disabled={isLoading}
                  className="bg-blue-500 hover:bg-blue-600 text-white justify-start"
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};