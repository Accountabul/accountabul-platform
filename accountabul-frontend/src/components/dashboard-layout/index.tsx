/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Briefcase,
  Bell,
  ChevronLeft,
  RefreshCw,
  LogOut,
  Sun,
  Building,
  MessageCircle,
  Users,
  Calculator,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { changeUserRole, getEffectiveRole, getUserRoleData, useSimpleAuth } from "@/app/auth/useSupabaseAuth";

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  notifications?: number;
  color: string;
}

type UserRole = "vendor" | "buyer";

interface ArchitectureDashboardLayoutProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const navItems: Record<UserRole, NavItem[]> = {
  vendor: [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
      color: "from-emerald-600 to-teal-500",
    },
    {
      label: "Chat",
      icon: MessageCircle,
      href: "/dashboard/chat",
      color: "from-emerald-600 to-teal-500",
    },
    {
      label: "Services",
      icon: Briefcase,
      href: "/dashboard/create-service",
      color: "from-emerald-600 to-teal-500",
    },
    {
      label: "Projects",
      icon: Briefcase,
      href: "/dashboard/projects",
      color: "from-emerald-600 to-teal-500",
    },
    {
      label: "Portfolio",
      icon: Briefcase,
      href: "/dashboard/vendor-portfolio",
      color: "from-emerald-600 to-teal-500",
    },
    {
      label: "Invoices",
      icon: Briefcase,
      href: "/dashboard/create-invoice",
      color: "from-emerald-600 to-teal-500",
    },
  ],
  buyer: [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
      color: "from-amber-500 to-orange-500",
    },
    {
      label: "Available Vendors",
      icon: Users,
      href: "/dashboard/available-vendors",
      color: "from-amber-500 to-orange-500",
    },
    {
      label: "Chat",
      icon: MessageCircle,
      href: "/dashboard/chat",
      color: "from-amber-500 to-orange-500",
    },
    {
      label: "Request Services",
      icon: Briefcase,
      href: "/dashboard/search-service",
      color: "from-amber-500 to-orange-500",
    },
    {
      label: "Calculator",
      icon: Calculator,
      href: "/dashboard/calculator",
      color: "from-amber-500 to-orange-500",
    },
  ],
};

const ArchitectureDashboardLayout = React.forwardRef<
  HTMLDivElement,
  ArchitectureDashboardLayoutProps
>(({ children, className, ...props }, ref) => {
  const router = useRouter();
  const { logout, isAuthenticated } = useSimpleAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [time, setTime] = useState(new Date());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRoleSwitching, setIsRoleSwitching] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [effectiveRole, setEffectiveRole] = useState<'vendor' | 'buyer' | null>(null);
  const [isLoadingRole, setIsLoadingRole] = useState(true);

  // Load user data from localStorage on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userRoleData = getUserRoleData();
      setUserData(userRoleData);
      
      // Get effective role
      const role = getEffectiveRole();
      setEffectiveRole(role);
      setIsLoadingRole(false);
    }
  }, []);

  const hasBothRoles = userData?.role === "both";

  useEffect(() => {
    // Only redirect if we're not loading and there's no effective role
    if (!isLoadingRole && !effectiveRole && isAuthenticated) {
      router.push("/");
    }
  }, [effectiveRole, router, isLoadingRole, isAuthenticated]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const path = window.location.pathname;

    // Only proceed if we have a valid effective role
    if (
      effectiveRole &&
      (effectiveRole === "vendor" || effectiveRole === "buyer")
    ) {
      const matchingItem = navItems[effectiveRole].find(
        (item) =>
          path === item.href ||
          (path.startsWith(item.href) && item.href !== "/dashboard") ||
          (item.href === "/dashboard" && path === "/dashboard")
      );

      if (matchingItem) {
        setActiveItem(matchingItem.label);
      }
    }
  }, [effectiveRole, router]);

  // Get active item color
  const getActiveItemColor = () => {
    if (!effectiveRole) return "from-emerald-600 to-teal-500";

    const item = navItems[effectiveRole].find(
      (item) => item.label === activeItem
    );
    return item?.color || "from-emerald-600 to-teal-500";
  };

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const handleRoleSwitch = () => {
    if (userData?.role === "both") {
      setIsRoleSwitching(true);
      const newRole = effectiveRole === "buyer" ? "vendor" : "buyer";

      // Add a small delay for animation
      setTimeout(() => {
        changeUserRole(newRole);
        
        // Update local state instead of reloading
        setEffectiveRole(newRole);
        
        // Update userData to reflect the new current role
        setUserData({
          ...userData,
          currentRole: newRole
        });
        
        setTimeout(() => {
          setIsRoleSwitching(false);
        }, 300);
      }, 300);
    }
  };

  const roleBadgeVariants = {
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: 10, transition: { duration: 0.2 } },
  };
  if (isLoadingRole) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl font-semibold text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn(
        "flex h-screen relative bg-stone-50 text-gray-900 z-50 overflow-hidden",
        className
      )}
      {...props}
    >
      {/* Background Architectural Elements */}
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 border-4 border-stone-800 rounded-full"></div>
        <div className="absolute bottom-40 left-40 w-96 h-96 border-4 border-stone-800 rotate-45"></div>
        <div className="absolute top-1/3 left-1/4 w-32 h-32 border-4 border-stone-800 rounded-lg"></div>
        <div className="absolute top-2/3 right-1/4 w-48 h-48 border-4 border-stone-800 -rotate-12"></div>
      </div>

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white backdrop-blur-md bg-opacity-90 shadow-lg">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <motion.div
              className="relative w-10 h-10 rounded-md overflow-hidden group shadow-lg"
              whileHover={{ scale: 1.05 }}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${getActiveItemColor()}`}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Building className="w-5 h-5 text-white" />
              </div>
            </motion.div>
            <div>
              <span className="font-semibold text-lg text-stone-800">
                Arch Pro
              </span>
            </div>
          </div>

          {/* Mobile Role Switcher */}
          {hasBothRoles && (
            <motion.button
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-200 shadow-sm"
              onClick={handleRoleSwitch}
              whileTap={{ scale: 0.95 }}
              disabled={isRoleSwitching}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={effectiveRole}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={roleBadgeVariants}
                >
                  <span className="text-xs font-medium text-stone-800">
                    {effectiveRole === "vendor" ? "Vendor" : "Buyer"}
                  </span>
                </motion.div>
              </AnimatePresence>
              <RefreshCw
                className={cn(
                  "w-3 h-3 text-stone-600",
                  isRoleSwitching && "animate-spin"
                )}
              />
            </motion.button>
          )}

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg bg-stone-100"
          >
            <div className="w-6 h-5 flex flex-col justify-between items-end">
              <span
                className={`block h-0.5 bg-stone-800 transition-all duration-300 ${
                  isMobileMenuOpen ? "w-6 -rotate-45 translate-y-2" : "w-6"
                }`}
              ></span>
              <span
                className={`block h-0.5 bg-stone-800 transition-all duration-300 ${
                  isMobileMenuOpen ? "opacity-0" : "w-4"
                }`}
              ></span>
              <span
                className={`block h-0.5 bg-stone-800 transition-all duration-300 ${
                  isMobileMenuOpen ? "w-6 rotate-45 -translate-y-2" : "w-5"
                }`}
              ></span>
            </div>
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <motion.div
        className={cn(
          "fixed md:static z-40 top-16 md:top-0 bottom-0 left-0 w-64 md:w-auto",
          "flex flex-col bg-white",
          "transform transition-transform duration-300",
          isCollapsed ? "md:w-24" : "md:w-72",
          isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
        animate={{ width: isCollapsed ? 96 : 288 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {/* Logo (Hidden on mobile) */}
        <div className="hidden md:flex items-center justify-between p-6 border-b border-stone-200">
          <motion.div
            className="flex items-center gap-4"
            animate={{ opacity: isCollapsed ? 0 : 1 }}
          >
            <motion.div
              className="relative w-12 h-12 rounded-md overflow-hidden group shadow-lg"
              whileHover={{ scale: 1.05 }}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${getActiveItemColor()}`}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Building className="w-6 h-6 text-white" />
              </div>
            </motion.div>

            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-semibold text-xl text-stone-800">
                  Arch Pro
                </span>
                <span className="text-xs text-stone-500">
                  {time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            )}
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="flex-1 py-8 px-4 space-y-3 overflow-y-auto">
          {/* Removed AnimatePresence from here - this was causing the issue */}
          {effectiveRole &&
            (effectiveRole === "vendor" || effectiveRole === "buyer") &&
            navItems[effectiveRole].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15, delay: index * 0.05 }}
              >
                <motion.button
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-lg relative",
                    "transition-all duration-200",
                    activeItem === item.label
                      ? `bg-gradient-to-r ${item.color} shadow-lg`
                      : "text-stone-600 hover:bg-stone-100",
                    isCollapsed ? "justify-center" : "justify-start"
                  )}
                  onClick={() => {
                    router.push(item.href);
                    setActiveItem(item.label);
                    setIsMobileMenuOpen(false);
                  }}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {activeItem === item.label ? (
                    <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-12 bg-white rounded-r-full" />
                  ) : null}

                  <item.icon
                    className={cn(
                      "w-6 h-6 relative",
                      activeItem === item.label
                        ? "text-white"
                        : "text-stone-500"
                    )}
                  />

                  {!isCollapsed && (
                    <span
                      className={cn(
                        "font-medium text-sm relative",
                        activeItem === item.label
                          ? "text-white"
                          : "text-stone-700"
                      )}
                    >
                      {item.label}
                    </span>
                  )}

                  {item.notifications && !isCollapsed && (
                    <span
                      className={cn(
                        "ml-auto px-2 py-0.5 rounded-full text-xs font-medium relative",
                        `bg-white/20 text-white`
                      )}
                    >
                      {item.notifications}
                    </span>
                  )}
                </motion.button>
              </motion.div>
            ))}
        </div>

        {/* Logout Button */}
        <div className="p-6 border-t border-stone-200">
            <motion.button
            className={cn(
              "w-full flex items-center gap-4 p-4 rounded-lg",
              "transition-all duration-200 text-stone-600 hover:bg-stone-100",
              isCollapsed ? "justify-center" : "justify-start"
            )}
            onClick={async () => {
              await logout();
            }}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            >
            <LogOut className="w-5 h-5 text-stone-500" />
            {!isCollapsed && (
              <span className="font-medium text-sm text-stone-700">Logout</span>
            )}
            </motion.button>
        </div>

        {/* Collapse Toggle Button (Hidden on mobile) */}
        <motion.button
          className={cn(
            "hidden md:flex absolute -right-5 top-20",
            "w-10 h-10 rounded-full",
            `bg-gradient-to-r ${getActiveItemColor()}`,
            "border-2 border-white",
            "items-center justify-center",
            "shadow-lg"
          )}
          onClick={() => setIsCollapsed(!isCollapsed)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <motion.div
            animate={{ rotate: isCollapsed ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronLeft className="w-4 h-4 text-white" />
          </motion.div>
        </motion.button>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden md:ml-0">
        {/* Top Bar (Hidden on mobile) */}
        <div
          className={cn(
            "hidden md:flex h-20 px-8 items-center justify-between gap-4 relative z-20",
            "bg-white/80 backdrop-blur-md shadow-sm"
          )}
        >
          {/* Page Title with Architectural Accent */}
          <div className="flex items-center">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 rounded-full bg-gradient-to-b from-stone-800 to-stone-500"></div>
              <h1 className="text-2xl font-light text-stone-800">
                {activeItem}
              </h1>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-6">
            {/* Time Display and Role Switcher */}
            <div className="hidden lg:flex items-center gap-6 text-stone-500 pr-6 border-r border-stone-200">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4" />
                <span className="text-sm">
                  {time.toLocaleDateString([], {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              {/* Role Switcher (Kept in same place as requested) */}
              {hasBothRoles && (
                <motion.button
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-md",
                    "bg-gradient-to-r from-stone-100 to-stone-200 border border-stone-300",
                    "hover:shadow-md transition-all duration-300"
                  )}
                  onClick={handleRoleSwitch}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isRoleSwitching}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={effectiveRole}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={roleBadgeVariants}
                    >
                      <span
                        className={`text-xs font-medium ${
                          effectiveRole === "vendor"
                            ? "text-amber-600"
                            : "text-emerald-600"
                        }`}
                      >
                        Switch to :{" "}
                        {effectiveRole === "vendor" ? "Buyer" : "Vendor"}
                      </span>
                    </motion.div>
                  </AnimatePresence>

                  <RefreshCw
                    className={cn(
                      "w-3 h-3 text-stone-500",
                      isRoleSwitching && "animate-spin"
                    )}
                  />
                </motion.button>
              )}
            </div>

            {/* Notification Button */}
            <motion.button
              className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-stone-100"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bell className="w-5 h-5 text-stone-500" />
              <span
                className={`absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-r ${getActiveItemColor()}`}
              />
            </motion.button>

            {/* Avatar with Architectural Styling */}
            <motion.button
              className={cn("w-10 h-10 overflow-hidden relative", "shadow-lg")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-r ${getActiveItemColor()}`}
              />
              <div className="absolute inset-0 flex items-center justify-center text-white font-medium">
                JD
              </div>
              <div className="absolute inset-0 border-2 border-white opacity-30" />
            </motion.button>
          </div>
        </div>

        {/* Main Content (with mobile top padding) */}
        <main
          className={cn(
            "flex-1 p-4 md:p-8 overflow-auto relative mt-16 md:mt-0",
            "bg-stone-50"
          )}
        >
          {/* Architectural accent elements */}
          <div className="absolute top-0 right-0 w-32 h-4 bg-gradient-to-r from-transparent to-stone-200 rounded-bl-full"></div>
          <div className="absolute bottom-0 left-0 w-48 h-6 bg-gradient-to-r from-stone-200 to-transparent rounded-tr-full"></div>

          {/* Use AnimatePresence correctly with only one child */}
          <AnimatePresence mode="wait">
            <motion.div
              className="relative z-20 max-w-6xl mx-auto"
              key={effectiveRole}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
});

ArchitectureDashboardLayout.displayName = "ArchitectureDashboardLayout";

export default ArchitectureDashboardLayout;
