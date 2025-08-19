"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useId, useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  ArrowRight,
  ChevronDown,
  Check,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatsSection } from "./StatsSection";
import { motion } from "framer-motion";
import ServicesSection from "./ServicesSection";
import ArchitecturalServicesPopup from "./ProcessSection";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { fetchCategories } from "@/redux/slices/serviceCategoriesSlice";
import { Category } from "@/types/category";
import { getUserDetails } from "@/app/config";
import { API_BASE_URL, TENANT_ID, useSimpleAuth } from "@/app/auth/useSupabaseAuth";
import { useRouter } from "next/navigation";
import { getApiHeaders } from "@/config/api";

// const popularSearches = [
//   { icon: Home, label: "Residential" },
//   { icon: Building2, label: "Commercial" },
//   { icon: Factory, label: "Industrial" },
// ];

export default function HeroSection() {
  const dispatch = useAppDispatch();
  const { items: categories, loading, error } = useAppSelector((state) => state.categories);
  
  const searchId = useId();
  const locationId = useId();
  const [searchFocus, setSearchFocus] = useState(false);
  const [isDailogOpen, setIsDailogOpen] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState("");
  const [locationValue, setLocationValue] = useState("");
  const [searchError, setSearchError] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line
  const [isLoading, setIsLoading] = useState(false);
  const {isAuthenticated} = useSimpleAuth();
  const router = useRouter();
  const user = getUserDetails();

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    setFilteredCategories(categories);
  }, [categories]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    
    if (value.trim() === "") {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter((category) =>
        category.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setSearchValue(category.name);
    setIsDropdownOpen(false);
    setSearchError("");
  };

  const handlePopularSearchClick = (label: string) => {
    const matchingCategory = categories.find(
      (category) => category.name.toLowerCase() === label.toLowerCase()
    );
    
    if (matchingCategory) {
      setSelectedCategory(matchingCategory);
      setSearchValue(matchingCategory.name);
    } else {
      setSearchValue(label);
      setSelectedCategory(null);
    }
    
    setSearchError("");
  };

  const handleClick = async () => {

    if (!selectedCategory) {
      setSearchError("Please select a category");
      return;
    }

    setIsLoading(true);
    const headers = await getApiHeaders();

    try {
      if (!isAuthenticated || !user?.data?.id) {
        setIsDailogOpen(true);
        setIsLoading(false);
        return;
      }
      const response = await fetch(
        `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}&user_id=${user.data.id}`,
        { headers: headers }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch user responses: ${response.status}`);
      }

      const data = await response.json();

      if (data.errors) {
        throw new Error(`API returned error: ${JSON.stringify(data.errors)}`);
      }

      // Check if user has responses for the selected form group
      const hasResponded = data.data?.some((item : any) => item.formGroup === selectedCategory?.formgroup);

      if (hasResponded) {
        router.push(`/dashboard/recommendations?category=${selectedCategory.id}`);
      } else {
        setIsDailogOpen(true);
      }
    } catch (error) {
      console.error("Error checking user responses:", error);
      setIsDailogOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedCategory(null);
    setSearchValue("");
  };

  return (
    <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      {/* Background Pattern */}
      <motion.div
        className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNMzAgMzBoMzB2MzBIMzB6IiBzdHJva2U9IiNlNWU3ZWIiIHN0cm9rZS13aWR0aD0iLjUiLz48L2c+PC9zdmc+')] opacity-50"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 0.5 }}
        transition={{ duration: 1 }}
      />

      {/* Main Content */}
      <div className="relative w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <motion.div
          className="max-w-5xl w-full"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Hero Text */}
          <motion.div
            className="text-center space-y-6 mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight tracking-tighter">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Design Your
              </motion.span>
              <motion.span
                className="block text-blue-600"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                Future Space
              </motion.span>
            </h1>
            <motion.p
              className="text-xl text-gray-600 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              Connect with India&apos;s premier architects to transform your
              architectural vision into stunning reality.
            </motion.p>
          </motion.div>

          {/* Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card
              className={`p-6 transition-all duration-300 ${
                searchFocus ? "shadow-2xl scale-[1.02]" : "shadow-lg"
              }`}
            >
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1" ref={dropdownRef}>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                  <div className="relative">
                    <div 
                      className="flex items-center"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      <Input
                        id={searchId}
                        type="text"
                        value={searchValue}
                        onChange={handleInputChange}
                        placeholder="What type of space are you looking to design? *"
                        className={`w-full pl-10 pr-12 py-6 text-lg rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors cursor-pointer ${
                          searchError ? 'border-red-500' : ''
                        }`}
                        onFocus={() => {
                          setSearchFocus(true);
                          setIsDropdownOpen(true);
                        }}
                        onBlur={() => setSearchFocus(false)}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex">
                        {searchValue && (
                          <button 
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearSelection();
                            }}
                            className="mr-2 text-gray-400 hover:text-gray-700"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        )}
                        <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                    
                    {isDropdownOpen && (
                      <div className="absolute z-20 w-full mt-1 bg-white rounded-xl shadow-lg max-h-64 overflow-y-auto border border-gray-200">
                        {loading ? (
                          <div className="p-4 text-center text-gray-500">Loading categories...</div>
                        ) : error ? (
                          <div className="p-4 text-center text-red-500">Error loading categories</div>
                        ) : filteredCategories.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">No categories found</div>
                        ) : (
                          <ul className="py-2">
                            {filteredCategories.map((category) => (
                              <li 
                                key={category.id}
                                className={`px-4 py-2 cursor-pointer hover:bg-gray-100 flex items-center justify-between ${
                                  selectedCategory?.id === category.id ? 'bg-blue-50 text-blue-600' : ''
                                }`}
                                onClick={() => handleCategorySelect(category)}
                              >
                                <span>{category.name}</span>
                                {selectedCategory?.id === category.id && <Check className="h-4 w-4" />}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                  {searchError && (
                    <p className="text-red-500 text-sm mt-1">{searchError}</p>
                  )}
                </div>
                <div className="relative md:w-48">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id={locationId}
                    type="text"
                    value={locationValue}
                    onChange={(e) => setLocationValue(e.target.value)}
                    placeholder="Pincode (Optional)"
                    className="w-full pl-10 pr-4 py-6 text-lg rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors"
                    onFocus={() => setSearchFocus(true)}
                    onBlur={() => setSearchFocus(false)}
                  />
                </div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    type="button"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-xl transition-all hover:shadow-lg"
                    onClick={handleClick}
                  >
                    <span className="flex items-center gap-2">
                      Search <ArrowRight className="w-5 h-5" />
                    </span>
                  </Button>
                </motion.div>
                <ArchitecturalServicesPopup
                  isDailogOpen={isDailogOpen}
                  setIsDailogOpen={setIsDailogOpen}
                  initialPincode={locationValue}
                  selectedCategoryId={selectedCategory?.id || null}
                  selectedFormGroup = {selectedCategory?.formgroup || null}
                />
              </div>

              {/* Popular Searches */}
              <motion.div
                className="mt-6"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <p className="text-sm text-gray-500 mb-3">Popular searches:</p>
                <div className="flex flex-wrap gap-3">
                  {filteredCategories.slice(0,2).map(( cat , index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 hover:border-blue-600 transition-colors"
                        onClick={() => handlePopularSearchClick(cat.name)}
                      >
                        {cat.name}
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </Card>
          </motion.div>

          {/* Services Section */}
          <div className="mt-14">
            <ServicesSection />
          </div>

          {/* Stats Section */}
          <div>
            <StatsSection />
          </div>
        </motion.div>
      </div>
    </div>
  );
}