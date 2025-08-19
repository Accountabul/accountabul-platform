"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Loader2, MapPin } from "lucide-react";
import { API_BASE_URL, TENANT_ID, useSimpleAuth } from "@/app/auth/useSupabaseAuth";
import { getApiHeaders } from "@/config/api";
import { getUserDetails } from "@/app/config";

interface FormOption {
  id: number;
  text: string;
}

interface FormItem {
  id: number;
  question: string;
  formType: "text" | "textarea" | "radio" | "checkbox";
  options: FormOption[];
}

interface FormGroupResponse {
  errors: any;
  data: {
    categoryId: string;
    categoryName: string;
    formGroup: {
      id: number;
      name: string;
      forms: FormItem[];
    };
  };
}

interface ServicePopup {
  isDailogOpen: boolean;
  setIsDailogOpen: (open: boolean) => void;
  initialPincode?: string;
  selectedCategoryId: string | null;
  selectedFormGroup: number | null;
}

const ArchitecturalServicesPopup: React.FC<ServicePopup> = ({
  isDailogOpen,
  setIsDailogOpen,
  initialPincode = "",
  selectedCategoryId,
  selectedFormGroup,
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [pincode, setPincode] = useState(initialPincode);
  const [needsPincode, setNeedsPincode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formQuestions, setFormQuestions] = useState<FormItem[]>([]);
  const [formGroupId, setFormGroupId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const { isAuthenticated} = useSimpleAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [waitingForUserDetails, setWaitingForUserDetails] = useState(false);
  const user = getUserDetails();

  console.log("Debug submission values:", {
    userId: user?.data?.buyer?.id,
    formGroupId: formGroupId,
    userDetails: JSON.parse(localStorage.getItem("user_details") || "{}"),
  });

  useEffect(() => {
    if (isDailogOpen) {
      setIsOpen(true);
    }
  }, [isDailogOpen]);

  useEffect(() => {
    setPincode(initialPincode);
  }, [initialPincode]);

  // Fetch questions from API when selectedCategoryId changes
  useEffect(() => {
    const fetchFormQuestions = async () => {
      if (!selectedCategoryId) return;

      setIsLoading(true);
      setSubmissionError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/category-formgroup/${selectedCategoryId}/?tenant_id=${TENANT_ID}`,
          {
            headers: await getApiHeaders(),
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch form questions: ${response.status}`);
        }

        const data: FormGroupResponse = await response.json();

        if (
          data &&
          data.data &&
          data.data.formGroup &&
          data.data.formGroup.forms
        ) {
          setFormQuestions(data.data.formGroup.forms);
          setCategoryName(data.data.categoryName);
          setFormGroupId(data.data.formGroup.id);
        } else {
          console.error("Invalid response format:", data);
          setSubmissionError(
            "Unable to load form data. Please try again later."
          );
        }
      } catch (error) {
        console.error("Error fetching form questions:", error);
        setSubmissionError(
          "Failed to load form questions. Please try again later."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchFormQuestions();
  }, [selectedCategoryId]);

  const handleInputChange = (questionId: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    if (formErrors[questionId]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validate all questions
    formQuestions.forEach((question) => {
      const questionId = `question-${question.id}`;
      if (!formData[questionId]) {
        newErrors[questionId] = `This question requires an answer`;
      }
    });

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateCurrentStep = () => {
    if (formQuestions.length === 0 || currentStep >= formQuestions.length) {
      return true;
    }

    const currentQuestion = formQuestions[currentStep];
    const newErrors: Record<string, string> = {};

    // Simple validation - consider all questions required
    if (!formData[`question-${currentQuestion.id}`]) {
      newErrors[
        `question-${currentQuestion.id}`
      ] = `This question requires an answer`;
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const simulateAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    const totalSteps = 5;
    const stepTime = 1000;

    for (let step = 1; step <= totalSteps; step++) {
      setTimeout(() => {
        setAnalysisProgress(step * (100 / totalSteps));
        if (step === totalSteps) {
          setIsAnalyzing(false);
          setAnalysisComplete(true);
        }
      }, step * stepTime);
    }
  };

  const handleNextStep = async () => {
    if (validateCurrentStep()) {
      if (currentStep < formQuestions.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        if (!pincode) {
          setNeedsPincode(true);
        } else {
          await handleFormSubmit();
        }
      }
    }
  };

  const handleFormSubmit = async () => {
    if (validateForm()) {
      if (!pincode) {
        setNeedsPincode(true);
      } else {
        if (!isAuthenticated) {
          setShowAuthPrompt(true);
        } else {
          await submitUserResponse();
        }
      }
    }
  };

  const formatResponsesForAPI = () => {
    return formQuestions.reduce((acc, question) => {
      const questionId = `question-${question.id}`;
      if (formData[questionId]) {
        acc[question.question] = Array.isArray(formData[questionId])
          ? formData[questionId].join(", ")
          : formData[questionId];
      }
      return acc;
    }, {} as Record<string, string>);
  };

  const submitUserResponse = async () => {
    setIsAnalyzing(true);
    setSubmissionError(null);

    try {
      if (!user?.data.id || !selectedFormGroup) {
        throw new Error("Missing user ID or form group ID");
      }

      // Format the responses as required by the API
      const formattedResponses = formatResponsesForAPI();

      const payload = {
        form_group: selectedFormGroup,
        user_id: user.data.id || "",
        buyer_id: user.data.buyer.id,
        responses: formattedResponses,
      };

      console.log("Submitting payload:", payload);

      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}`,
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify(payload),
        }
      );

      const responseData = await response.json();

      if (!response.ok) {
        console.error("API response error:", responseData);
        throw new Error(responseData.error || "Failed to submit user response");
      }

      console.log("Response submitted successfully:", responseData);
      simulateAnalysis();
    } catch (error: any) {
      console.error("Error submitting user response:", error);
      setIsAnalyzing(false);
      setSubmissionError(
        error.message || "Failed to submit. Please try again later."
      );
    }
  };

  const storeFormDataBeforeAuth = () => {
    const formattedResponses = formatResponsesForAPI();
    const responseData = {
      form_group: selectedFormGroup,
      category_id: selectedCategoryId,
      responses: formattedResponses,
      pincode: pincode,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem("pending_form_responses", JSON.stringify(responseData));
    
    console.log("Form data stored before authentication:", responseData);
    return responseData;
  };

  useEffect(() => {
    const checkUserDetails = async () => {
      if (isAuthenticated && showAuthPrompt) {
        setWaitingForUserDetails(true);
  
        // Add a minimum loading time of 2 seconds
        const minLoadingTime = 2000; // 2 seconds
        const startTime = Date.now();
  
        const checkInterval = setInterval(() => {
          const userDetailsStr = localStorage.getItem("user_details");
          const elapsedTime = Date.now() - startTime;
          
          // Try to parse user details and verify they exist
          try {
            const userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
            const hasValidDetails = userDetails && 
              (userDetails.data?.id || 
               userDetails.data?.buyer?.id || 
               (Array.isArray(userDetails.data) && userDetails.data.length > 0));
  
            if (hasValidDetails && elapsedTime >= minLoadingTime) {
              // User details exist AND minimum time has passed, we can proceed
              clearInterval(checkInterval);
              setWaitingForUserDetails(false);
              setShowAuthPrompt(false); // Important! This was missing
              handleAuthAfterLogin(userDetails);
            } else if (hasValidDetails && elapsedTime < minLoadingTime) {
              // User details exist but minimum time hasn't passed yet
              console.log(
                `User details loaded, waiting additional ${
                  minLoadingTime - elapsedTime
                }ms`
              );
            }
          } catch (error) {
            console.error("Error parsing user details:", error);
          }
        }, 500);
  
        // Set a timeout to prevent indefinite waiting
        setTimeout(() => {
          clearInterval(checkInterval);
          setWaitingForUserDetails(false);
          
          // Check one more time in case the interval missed it
          const userDetailsStr = localStorage.getItem("user_details");
          try {
            const userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
            const hasValidDetails = userDetails && 
              (userDetails.data?.id || 
               userDetails.data?.buyer?.id || 
               (Array.isArray(userDetails.data) && userDetails.data.length > 0));
               
            if (hasValidDetails) {
              setShowAuthPrompt(false);
              handleAuthAfterLogin(userDetails);
            } else {
              setSubmissionError(
                "Unable to retrieve user details. Please try again."
              );
              setShowAuthPrompt(false);
            }
          } catch (error) {
            console.error("Error in final check of user details:", error);
            setSubmissionError(
              "Unable to retrieve user details. Please try again."
            );
            setShowAuthPrompt(false);
          }
        }, 10000); // 10 second timeout
      }
    };
  
    checkUserDetails();
  }, [isAuthenticated, showAuthPrompt]);

  const handleAuthAfterLogin = (userDetails: any) => {
    if (userDetails.data?.buyer?.id) {
      const formattedResponses = formatResponsesForAPI();
      
      const responseData = {
        form_group: selectedFormGroup,
        category_id: selectedCategoryId,
        user_id: userDetails.data.id,
        buyer_id: userDetails.data.buyer.id,
        responses: formattedResponses,
        pincode: pincode
      };
      localStorage.setItem("pending_form_responses", JSON.stringify(responseData));
      router.push('/dashboard/search-service');
      setIsOpen(false);
      setIsDailogOpen(false);
    } else {
      setSubmissionError("You must be a buyer to submit this form.");
      setTimeout(() => {
        router.push('/dashboard');
        setIsOpen(false);
        setIsDailogOpen(false);
      }, 3000);
    }
  };

  const handlePincodeSubmit = () => {
    if (!pincode.trim()) {
      setFormErrors((prev) => ({
        ...prev,
        pincode: "Pincode is required",
      }));
      return;
    }
    setNeedsPincode(false);

    handleFormSubmit();
  };
  const handleLogin = () => { 
    storeFormDataBeforeAuth();
    // Redirect to auth page instead of direct login call
    router.push('/auth');
  }

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    setIsOpen(false);
    setIsDailogOpen(false);
    router.push(`/dashboard/recommendations?category=${selectedCategoryId}`);
  };

  const renderPincodePrompt = () => (
    <div className="py-6">
      <h3 className="text-lg font-semibold mb-4">Almost there!</h3>
      <p className="text-sm text-gray-600 mb-4">
        Please provide your pincode to help us connect you with nearby
        professionals.
      </p>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          type="text"
          value={pincode}
          onChange={(e) => setPincode(e.target.value)}
          placeholder="Enter your pincode"
          className="w-full pl-10"
        />
        {formErrors.pincode && (
          <p className="text-red-500 text-sm mt-1">{formErrors.pincode}</p>
        )}
      </div>
      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={() => setNeedsPincode(false)}>
          Back
        </Button>
        <Button onClick={handlePincodeSubmit}>Continue</Button>
      </div>
    </div>
  );

  const renderAuthPrompt = () => (
    <div className="py-6">
      <h3 className="text-lg font-semibold mb-4">Please Log In or Sign Up</h3>
      <p className="text-sm text-gray-600 mb-4">
        You need to log in or sign up to continue.
      </p>

      {waitingForUserDetails ? (
        <div className="text-center py-4">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            Loading your account information...
          </p>
        </div>
      ) : (
        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={() => handleLogin()}>
            Log In
          </Button>
          <Button onClick={() => {
            storeFormDataBeforeAuth();
            router.push('/roles');}}>Sign Up</Button>
        </div>
      )}
    </div>
  );

  const renderQuestion = (question: FormItem) => {
    const questionId = `question-${question.id}`;

    switch (question.formType) {
      case "text":
      case "textarea":
        return (
          <div key={questionId} className="mb-4">
            <label className="block mb-2 font-medium">
              {question.question}
            </label>
            {question.formType === "text" ? (
              <Input
                type="text"
                value={formData[questionId] || ""}
                onChange={(e) => handleInputChange(questionId, e.target.value)}
                className="w-full"
              />
            ) : (
              <Textarea
                value={formData[questionId] || ""}
                onChange={(e) => handleInputChange(questionId, e.target.value)}
                className="w-full"
              />
            )}
            {formErrors[questionId] && (
              <p className="text-red-500 text-sm mt-1">
                {formErrors[questionId]}
              </p>
            )}
          </div>
        );
      case "radio":
        return (
          <div key={questionId} className="mb-4">
            <label className="block mb-2 font-medium">
              {question.question}
            </label>
            <div className="space-y-2">
              {question.options?.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`${questionId}-${option.id}`}
                    name={questionId}
                    value={option.text}
                    checked={formData[questionId] === option.text}
                    onChange={() => handleInputChange(questionId, option.text)}
                    className="h-4 w-4 text-blue-600"
                  />
                  <label htmlFor={`${questionId}-${option.id}`}>
                    {option.text}
                  </label>
                </div>
              ))}
            </div>
            {formErrors[questionId] && (
              <p className="text-red-500 text-sm mt-1">
                {formErrors[questionId]}
              </p>
            )}
          </div>
        );
      case "checkbox":
        return (
          <div key={questionId} className="mb-4">
            <label className="block mb-2 font-medium">
              {question.question}
            </label>
            <div className="space-y-2">
              {question.options?.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${questionId}-${option.id}`}
                    checked={
                      formData[questionId]?.includes(option.text) || false
                    }
                    onCheckedChange={(checked) => {
                      const currentValues = formData[questionId] || [];
                      const newValues = checked
                        ? [...currentValues, option.text]
                        : currentValues.filter(
                            (val: string) => val !== option.text
                          );
                      handleInputChange(questionId, newValues);
                    }}
                  />
                  <label htmlFor={`${questionId}-${option.id}`}>
                    {option.text}
                  </label>
                </div>
              ))}
            </div>
            {formErrors[questionId] && (
              <p className="text-red-500 text-sm mt-1">
                {formErrors[questionId]}
              </p>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const renderContent = () => {
    if (showAuthPrompt) {
      return renderAuthPrompt();
    }

    if (isLoading) {
      return (
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-600">Loading form questions...</p>
        </div>
      );
    }

    if (submissionError) {
      return (
        <div className="text-center py-8">
          <div className="text-red-500 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-4">Submission Error</h3>
          <p className="text-sm text-red-600 mb-6">{submissionError}</p>
          <Button onClick={() => {
            router.push('/');
          }}>Try Again</Button>
        </div>
      );
    }

    if (isAnalyzing) {
      return (
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-4">
            Analyzing Your Requirements
          </h3>
          <Progress value={analysisProgress} className="w-64 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            Please wait while we process your information...
          </p>
        </div>
      );
    }

    if (analysisComplete) {
      return (
        <div className="text-center py-8">
          <div className="text-green-500 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-4">Analysis Complete!</h3>
          <p className="text-sm text-gray-600 mb-6">
            We&apos;ve analyzed your requirements and prepared personalized
            recommendations.
          </p>
          <Button onClick={handleComplete}>Continue to Recommendations</Button>
        </div>
      );
    }

    if (needsPincode) {
      return renderPincodePrompt();
    }

    if (formQuestions.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-sm text-gray-600">
            No questions available for this category.
          </p>
        </div>
      );
    }

    return (
      <>
        <div>
          {formQuestions[currentStep] &&
            renderQuestion(formQuestions[currentStep])}
        </div>

        <div className="flex justify-between mt-8">
          {currentStep > 0 && (
            <Button variant="outline" onClick={handlePrevStep}>
              Previous
            </Button>
          )}
          <Button onClick={handleNextStep} className="ml-auto">
            {currentStep < formQuestions.length - 1 ? "Next" : "Submit"}
          </Button>
        </div>
      </>
    );
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setIsDailogOpen(false);
        }
      }}
    >
      <DialogContent className="p-8 bg-white rounded-lg w-full">
        <DialogHeader>
          <DialogTitle>
            {!isAnalyzing &&
            !analysisComplete &&
            !needsPincode &&
            !showAuthPrompt &&
            !submissionError
              ? categoryName || "Service Form"
              : ""}
          </DialogTitle>
        </DialogHeader>

        {renderContent()}
      </DialogContent>
    </Dialog>
  );
};

export default ArchitecturalServicesPopup;