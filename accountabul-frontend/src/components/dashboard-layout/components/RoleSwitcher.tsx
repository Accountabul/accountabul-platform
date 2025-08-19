import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, User, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "@/context/userRoleContext";

interface RoleSwitcherProps {
  className?: string;
}

const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ className }) => {
  const { role, setRole } = useRole();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const toggleDropdown = () => setIsOpen(!isOpen);
  const closeDropdown = () => setIsOpen(false);
  
  const handleRoleChange = (newRole: "vendor" | "client") => {
    setRole(newRole);
    closeDropdown();
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);
  
  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      <motion.button
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg",
          "text-sm font-medium text-slate-700",
          "bg-white border border-slate-200 hover:bg-slate-50",
          "transition-all duration-200"
        )}
        onClick={toggleDropdown}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {role === "vendor" ? (
          <>
            <Briefcase className="w-4 h-4 text-slate-500" />
            <span>Vendor</span>
          </>
        ) : (
          <>
            <User className="w-4 h-4 text-slate-500" />
            <span>Client</span>
          </>
        )}
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-400 transition-transform",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
      </motion.button>
      
      {/* Portal the dropdown menu to the document body to avoid z-index issues */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 pointer-events-none">
            <div 
              className=" relative pointer-events-auto"
              style={{
                top: dropdownRef.current ? dropdownRef.current.getBoundingClientRect().bottom + window.scrollY : 0,
                left: dropdownRef.current ? dropdownRef.current.getBoundingClientRect().left + window.scrollX : 0,
              }}
            >
              <motion.div
                className={cn(
                  "mt-1 w-40",
                  "bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden"
                )}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <div className="py-1">
                  <button
                    className={cn(
                      "w-full flex items-center gap-2 px-4 py-2",
                      "text-sm text-left transition-colors",
                      role === "client"
                        ? "bg-slate-50 text-slate-900"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                    onClick={() => handleRoleChange("client")}
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>Client</span>
                  </button>
                  <button
                    className={cn(
                      "w-full flex items-center gap-2 px-4 py-2",
                      "text-sm text-left transition-colors",
                      role === "vendor"
                        ? "bg-slate-50 text-slate-900"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                    onClick={() => handleRoleChange("vendor")}
                  >
                    <Briefcase className="w-4 h-4 text-slate-500" />
                    <span>Vendor</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoleSwitcher;