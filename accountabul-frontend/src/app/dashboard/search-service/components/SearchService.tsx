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
  Loader,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { fetchCategories } from "@/redux/slices/serviceCategoriesSlice";
import { Category } from "@/types/category";
import { useRouter } from "next/navigation";
import ArchitecturalServicesPopup from "@/components/landing/components/ProcessSection";
import { getUserDetails } from "@/app/config";
import { API_BASE_URL, TENANT_ID } from "@/app/auth/useSupabaseAuth";
import { getApiHeaders } from "@/config/api";

const SearchService = () => {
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
  const [savedResponses, setSavedResponses] = useState<any[]>([]);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [responsesFetched, setResponsesFetched] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const user = getUserDetails();
  const [activeTab, setActiveTab] = useState('search');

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

  useEffect(() => {
    const fetchSavedResponses = async () => {
      // Skip if no user ID or if responses were already fetched
      if (!user?.data?.id || responsesFetched) return;
      const headers = await getApiHeaders();

      try {
        setResponsesLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}&user_id=${user.data.id}`,
          { headers: headers }
        );

        if (response.ok) {
          const data = await response.json();
          
          const enrichedResponses = data.data?.map((response: any) => {
            const matchingCategory = categories.find(cat => cat.formgroup === response.formGroup);
            return {
              ...response,
              categoryId: matchingCategory?.id || null,
              categoryName: matchingCategory?.name || `Category ${response.formGroup}`
            };
          }) || [];
          
          setSavedResponses(enrichedResponses);
        }
      } catch (error) {
        console.error("Failed to fetch saved responses:", error);
      } finally {
        setResponsesLoading(false);
        setResponsesFetched(true);
      }
    };

    // Only fetch if categories are loaded and responses haven't been fetched yet
    if (categories.length > 0 && !responsesFetched) {
      fetchSavedResponses();
    }
  }, [user, categories, responsesFetched]);

  // Reset the responsesFetched flag when the component is unmounted or when the page reloads
  useEffect(() => {
    const handleBeforeUnload = () => {
      setResponsesFetched(false);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    const pendingFormResponses = localStorage.getItem("pending_form_responses");
    if (pendingFormResponses) {
      const parsedResponses = JSON.parse(pendingFormResponses);
      handlePendingFormSubmission(parsedResponses);
    }
  }, []);

  const handleDeleteResponse = (id : string) => {
    console.log(`Delete response with ID: ${id}`);
    
    if (window.confirm("Are you sure you want to delete this saved response?")) {
      setSavedResponses(prev => prev.filter(response => response.id !== id));
    }
  };

  const handlePendingFormSubmission = async (pendingResponses: any) => {
    const headers = await getApiHeaders();
    try {
      const response = await fetch(
        `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}&user_id=${pendingResponses.user_id}`,
        { headers: headers }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch user responses: ${response.status}`);
      }

      const data = await response.json();

      if (data.errors) {
        throw new Error(`API returned error: ${JSON.stringify(data.errors)}`);
      }

      const hasResponded = data.data?.some((item: any) => item.formGroup === pendingResponses.form_group);

      if (!hasResponded) {
        await submitPendingFormResponses(pendingResponses);
      }

      localStorage.removeItem("pending_form_responses");
      router.push(`/dashboard/recommendations?category=${pendingResponses.category_id}`);
    } catch (error) {
      console.error("Error handling pending form submission:", error);
    }
  };

  const submitPendingFormResponses = async (pendingResponses: any) => {
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `h${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}`,
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify(pendingResponses),
        }
      );

      if (!response.ok) {
        const responseData = await response.json();
        console.error("API response error:", responseData);
        throw new Error(responseData.error || "Failed to submit user response");
      }

      console.log("Pending form responses submitted successfully");
    } catch (error) {
      console.error("Error submitting pending form responses:", error);
    }
  };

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

  const handleClick = async () => {
    if (!selectedCategory) {
      setSearchError("Please select a category");
      return;
    }

    try {
      if (!user?.data?.id) {
        setIsDailogOpen(true);
        return;
      }

      // const tenantId = "97ed64f4-97fc-4aa5-89f2-520937627ca5";
      // const response = await fetch(
      //   `https://leadgen-backend-b8cscjfbbbftgyh5.canadacentral-01.azurewebsites.net/api/v1/user-responses/?tenant_id=${tenantId}&user_id=${user.data.id}`
      // );

      // if (!response.ok) {
      //   throw new Error(`Failed to fetch user responses: ${response.status}`);
      // }

      // const data = await response.json();

      // if (data.errors) {
      //   throw new Error(`API returned error: ${JSON.stringify(data.errors)}`);
      // }

      // // Check if user has responses for the selected form group
      // const hasResponded = data.data?.some((item: any) => item.formGroup === selectedCategory?.formgroup);

      // if (hasResponded) {
      //   router.push(`/dashboard/recommendations?category=${selectedCategory.id}`);
      // } else {
        setIsDailogOpen(true);
      // }
    } catch (error) {
      console.error("Error checking user responses:", error);
      setIsDailogOpen(true);
    }
  };

  const clearSelection = () => {
    setSelectedCategory(null);
    setSearchValue("");
  };

  // Navigate to recommendations with the category ID instead of formGroup
  const navigateToRecommendations = (response: any) => {
    // Use categoryId if available, otherwise fallback to formGroup
    const categoryParam = response.categoryId || response.formGroup;
    router.push(`/dashboard/recommendations?category=${categoryParam}`);
  };

  return (
    <div className="relative">
      <div className="relative w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        {/* Tabs */}
        <div className="w-full max-w-4xl mb-6">
          <div className="flex border-b border-gray-200">
            <button
              className={`px-6 py-3 font-medium text-sm ${activeTab === 'search' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('search')}
            >
              Search
            </button>
            <button
              className={`px-6 py-3 font-medium text-sm ${activeTab === 'saved' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('saved')}
            >
              Saved Responses
            </button>
          </div>
        </div>
  
        {/* Search Tab */}
        {activeTab === 'search' && (
          <Card className={`p-6 transition-all duration-300 max-w-4xl w-full ${searchFocus ? "shadow-2xl scale-[1.02]" : "shadow-lg"}`}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1" ref={dropdownRef}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                <div className="relative">
                  <div className="flex items-center" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                    <Input
                      id={searchId}
                      type="text"
                      value={searchValue}
                      onChange={handleInputChange}
                      placeholder="What type of space are you looking to design? *"
                      className={`w-full pl-10 pr-12 py-6 text-lg rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors cursor-pointer ${searchError ? 'border-red-500' : ''}`}
                      onFocus={() => {
                        setSearchFocus(true);
                        setIsDropdownOpen(true);
                      }}
                      onBlur={() => setSearchFocus(false)}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex">
                      {searchValue && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); clearSelection(); }} className="mr-2 text-gray-400 hover:text-gray-700">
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
                            <li key={category.id} className={`px-4 py-2 cursor-pointer hover:bg-gray-100 flex items-center justify-between ${selectedCategory?.id === category.id ? 'bg-blue-50 text-blue-600' : ''}`} onClick={() => handleCategorySelect(category)}>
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
              <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-xl transition-all hover:shadow-lg" onClick={handleClick}>
                <span className="flex items-center gap-2">
                  Search <ArrowRight className="w-5 h-5" />
                </span>
              </Button>
              <ArchitecturalServicesPopup
                isDailogOpen={isDailogOpen}
                setIsDailogOpen={setIsDailogOpen}
                initialPincode={locationValue}
                selectedCategoryId={selectedCategory?.id || null}
                selectedFormGroup={selectedCategory?.formgroup || null}
              />
            </div>
          </Card>
        )}
  
        {/* Saved Responses Tab */}
        {activeTab === 'saved' && (
          <div className="w-full max-w-4xl">
            <h2 className="text-2xl font-semibold mb-4">Saved Responses</h2>
            {responsesLoading ? (
              <div className="flex justify-center items-center p-12">
                <Loader className="h-8 w-8 text-blue-600 animate-spin" />
                <span className="ml-3 text-gray-600">Loading saved responses...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedResponses.map((response) => (
                  <Card 
                    key={response.id} 
                    className="p-4 hover:shadow-lg"
                  >
                    <div className="flex justify-between items-start">
                      <h3 
                        className="text-lg font-semibold cursor-pointer hover:text-blue-600"
                        onClick={() => navigateToRecommendations(response)}
                      >
                        {response.categoryName}
                      </h3>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteResponse(response.id);
                        }}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      {response.formGroup && <p>Type: {response.formGroup}</p>}
                      {response.pincode && <p>Pincode: {response.pincode}</p>}
                    </div>
                  </Card>
                ))}
                {savedResponses.length === 0 && (
                  <div className="col-span-full text-center p-8 text-gray-500">
                    No saved responses found. Search for services to start.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchService;