"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import ArchitectVendorDashboard from "./components/buyers-dashboard";
import ClientDashboard from "./components/sellers-dashboard";
import { API_BASE_URL, getEffectiveRole, TENANT_ID, useSimpleAuth } from "../auth/useSupabaseAuth";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { Loader2 } from "lucide-react";
import { getApiHeaders } from "@/config/api";

const Page = () => {
  const router = useRouter();
  const { isAuthenticated } = useSimpleAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [effectiveRole, setEffectiveRole] = useState<'vendor' | 'buyer' | null>(null);

  // Get user details and effective role from localStorage on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userDetailsStr = localStorage.getItem("user_details");
      setUserDetails(userDetailsStr ? JSON.parse(userDetailsStr) : null);
      
      const role = getEffectiveRole();
      setEffectiveRole(role);
    }
  }, []);
  const handlePendingFormSubmission = async (pendingResponses: any) => {
    if (typeof window === 'undefined') return;
    
    try {
      setIsLoading(true);

      // First, ensure we have the user details for the payload
      if (!userDetails || !userDetails.data || !userDetails.data.id) {
        console.error("User details not available");
        toast.error("User details not available. Please log in again.");
        setIsLoading(false);
        return;
      }

      const header = await getApiHeaders();

      const response = await fetch(
        `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}&user_id=${userDetails.data.id}`,
        {
          headers: header,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch user responses: ${response.status}`);
      }

      const data = await response.json();

      if (data.errors) {
        throw new Error(`API returned error: ${JSON.stringify(data.errors)}`);
      }

      const hasResponded = data.data?.some(
        (item: any) => item.formGroup === pendingResponses.form_group
      );

      if (!hasResponded) {
        const payload = {
          form_group: pendingResponses.form_group,
          user_id: userDetails.data.id || "",
          buyer_id: userDetails.data.buyer?.id,
          responses: pendingResponses.responses,
        };

        await submitPendingFormResponses(payload);
        toast.success("Form responses submitted successfully");
      } else {        toast.info("You have already submitted responses for this form");
      }

      if (typeof window !== 'undefined') {
        localStorage.removeItem("pending_form_responses");
      }
      router.push(
        `/dashboard/recommendations?category=${pendingResponses.category_id}`
      );
    } catch (error) {
      console.error("Error handling pending form submission:", error);
      toast.error("Error processing your form submission");
    } finally {
      setIsLoading(false);
    }
  };

  const submitPendingFormResponses = async (pendingResponses: any) => {
    try {
      const header = await getApiHeaders();
      
      const response = await fetch(
        `${API_BASE_URL}/user-responses/?tenant_id=${TENANT_ID}`,
        {
          method: "POST",
          headers: header,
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
      throw error; // Re-throw to be handled by the parent function
    }
  };
  useEffect(() => {
    const checkPendingResponses = async () => {
      if (typeof window === 'undefined') return;
      
      const pendingFormResponses = localStorage.getItem(
        "pending_form_responses"
      );

      if (pendingFormResponses) {
        const parsedResponses = JSON.parse(pendingFormResponses);

        if (effectiveRole === "buyer") {
          await handlePendingFormSubmission(parsedResponses);
        } else if (effectiveRole === "vendor") {
          localStorage.removeItem("pending_form_responses");
          toast.info("Previous form submission cleared");
        }
      }
    };    if (isAuthenticated && userDetails) {
      checkPendingResponses();
    }
  }, [isAuthenticated, effectiveRole, userDetails]);
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg">Processing your previous form submission...</p>
      </div>
    );
  }

  // Show loading while userDetails are being fetched from localStorage
  if (typeof window !== 'undefined' && !userDetails && isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <Toaster position="top-right" />
      {effectiveRole === "vendor" && <ArchitectVendorDashboard />}
      {effectiveRole === "buyer" && <ClientDashboard />}
    </div>
  );
};

export default Page;
