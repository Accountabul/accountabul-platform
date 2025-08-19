"use client";
/* eslint-disable*/
import React, { useState, useEffect } from "react";
import {
  API_BASE_URL,
  getEffectiveRole,
  getUserRoleData,
  TENANT_ID,
} from "@/app/auth/useSupabaseAuth";
import { fetchCategories } from "@/redux/slices/serviceCategoriesSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Image,
  Video,
  File,
  X,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Formik,
  Form,
  Field,
  ErrorMessage,
  FormikHelpers,
  FieldArray,
} from "formik";
import * as Yup from "yup";
import ViewServiceMedia from "./ViewServiceMedia";
import { getApiHeaders } from "@/config/api";

interface Category {
  id: string;
  name: string;
}

interface Service {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  categoryId: string;
  category?: string;
  created_at: string;
  media?: Media[];
}

interface Media {
  id: string;
  service_id: string;
  media_type: "image" | "video" | "document";
  media_url: string;
  created_at: string;
}

interface ServiceFormValues {
  categoryId: string;
  name: string;
  description: string;
  cover_image: string;
}

interface MediaItem {
  media_type: "image" | "video" | "document";
  media_url: string;
}

interface MediaFormValues {
  mediaItems: MediaItem[];
}

const validationSchema = Yup.object({
  categoryId: Yup.string().required("Please select a category"),
  name: Yup.string()
    .min(3, "Service name must be at least 3 characters")
    .required("Service name is required"),
  description: Yup.string()
    .min(10, "Description must be at least 10 characters")
    .required("Description is required"),
});

const mediaValidationSchema = Yup.object({
  mediaItems: Yup.array()
    .of(
      Yup.object().shape({
        media_type: Yup.string()
          .oneOf(["image", "video", "document"], "Invalid media type")
          .required("Type required"),
        media_url: Yup.string()
          .url("Must be a valid URL")
          .required("URL required"),
      })
    )
    .min(1, "Add at least one media item"),
  // cover_image: Yup.string()
  // .url("Must be a valid URL")
  // .required("Cover image URL is required"),
});

// Helper functions for media management
const addMedia = async (serviceId: string, media: MediaFormValues) => {
  const headers = await getApiHeaders();
  const response = await fetch(
    `${API_BASE_URL}/media/?tenant_id=${TENANT_ID}`,
    {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        service_id: serviceId,
        image_urls: media.mediaItems
          .filter((item) => item.media_type === "image")
          .map((item) => item.media_url),
        video_urls: media.mediaItems
          .filter((item) => item.media_type === "video")
          .map((item) => item.media_url),
        document_urls: media.mediaItems
          .filter((item) => item.media_type === "document")
          .map((item) => item.media_url),
      }),
    }
  );
  if (!response.ok) throw new Error("Failed to add media");
};

const CreateVendorService: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { vendor } = getUserRoleData();
  const effectiveRole = getEffectiveRole();
  const categories = useSelector(
    (state: RootState) => state.categories.items
  ) as Category[];
  const categoriesLoading = useSelector(
    (state: RootState) => state.categories.loading
  );

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<"service" | "media">(
    "service"
  );
  const [newServiceId, setNewServiceId] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null
  );
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNext: false,
    hasPrevious: false,
    nextUrl: null,
    previousUrl: null,
  });
  // Initial form values
  const initialValues: ServiceFormValues = {
    categoryId: "",
    name: "",
    description: "",
    cover_image: "",
  };

  // Initial media form values
  const initialMediaValues: MediaFormValues = {
    mediaItems: [{ media_type: "image", media_url: "" }],
  };

  // Check if user has appropriate role
  const hasAccess = effectiveRole === "vendor";

  useEffect(() => {
    if (hasAccess) {
      dispatch(fetchCategories());
      fetchVendorServices();
    }
  }, [dispatch, hasAccess, vendor?.id]);

  const fetchVendorServices = async (url = null) => {
    if (!vendor?.id) return;

    const headers = await getApiHeaders();

    setIsLoading(true);
    try {
      const apiUrl =
        url ||
        `${API_BASE_URL}/services/?tenant_id=${TENANT_ID}&vendor_id=${vendor.id}`;

      const response = await fetch(apiUrl, { headers: headers });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      const servicesWithCategoryNames = data.data.results.map(
        (service: Service) => {
          const category = categories.find(
            (cat) => cat.id === service.categoryId
          );
          return {
            ...service,
            categoryName: category?.name || "Unknown Category",
          };
        }
      );
      setServices(servicesWithCategoryNames);
      setPagination({
        currentPage: url ? pagination.currentPage : 1,
        totalPages: Math.ceil(data.data.count / 10),
        hasNext: !!data.data.next,
        hasPrevious: !!data.data.previous,
        nextUrl: data.data.next,
        previousUrl: data.data.previous,
      });
    } catch (error) {
      console.error("Failed to fetch services:", error);
      toast.error("Error fetching services", {
        description: "Could not load your services. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add these functions to handle navigation
  const handleNextPage = () => {
    if (pagination.nextUrl) {
      fetchVendorServices(pagination.nextUrl);
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (pagination.previousUrl) {
      fetchVendorServices(pagination.previousUrl);
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    }
  };

  const handleSubmit = async (values: ServiceFormValues) => {
    if (!vendor?.id) {
      toast.error("Error", {
        description: "Vendor ID not found",
      });
      return;
    }

    setIsCreating(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/services/?tenant_id=${TENANT_ID}`,
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify({
            name: values.name,
            description: values.description,
            cover_image: values.cover_image,
            is_active: true,
            categoryId: values.categoryId,
            vendor: vendor.id,
            copied_from: null,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create service");
      }

      const responseData = await response.json();

      toast.success("Service created", {
        description: "Now you can add media to your service",
      });

      setNewServiceId(responseData.data.id);
      setCurrentStep("media");
    } catch (error) {
      console.error("Failed to create service:", error);
      toast.error("Error creating service", {
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleMediaSubmit = async (
    values: MediaFormValues,
    { resetForm }: FormikHelpers<MediaFormValues>
  ) => {
    if (!newServiceId) {
      toast.error("Error", {
        description: "Service ID not found",
      });
      return;
    }

    setIsUploadingMedia(true);
    try {
      await addMedia(newServiceId, values);

      toast.success("Media added", {
        description: `Successfully added ${values.mediaItems.length} media item(s) to your service`,
      });

      resetForm();
      setShowForm(false);
      setCurrentStep("service");
      setNewServiceId(null);
      fetchVendorServices();
    } catch (error) {
      console.error("Failed to add media:", error);
      toast.error("Error adding media", {
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleCancel = () => {
    // If in media step, go back to service step
    if (currentStep === "media" && newServiceId) {
      const confirmCancel = window.confirm(
        "Are you sure you want to cancel? Your service has been created but no media will be added. You can add media later from the Manage page."
      );

      if (confirmCancel) {
        setCurrentStep("service");
        setNewServiceId(null);
        setShowForm(false);
        fetchVendorServices();
      }
    } else {
      // Just close the form
      setShowForm(false);
      setCurrentStep("service");
      setNewServiceId(null);
    }
  };

  const getMediaTypeIcon = (type: string) => {
    switch (type) {
      case "image":
        return <Image className="w-4 h-4" />;
      case "video":
        return <Video className="w-4 h-4" />;
      case "document":
        return <File className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getMediaTypeLabel = (type: string) => {
    switch (type) {
      case "image":
        return "Image";
      case "video":
        return "Video";
      case "document":
        return "Document";
      default:
        return "Media";
    }
  };

  if (!hasAccess) {
    return (
      <Card className="w-full max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>
            You need vendor privileges to access this page.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Vendor Services</h1>

        <Button
          onClick={() => {
            if (showForm) {
              handleCancel();
            } else {
              setShowForm(true);
            }
          }}
          className="flex items-center gap-2"
        >
          {showForm ? (
            "Cancel"
          ) : (
            <>
              <Plus size={16} />
              Create Service
            </>
          )}
        </Button>
      </div>

      {/* Create Service & Media Upload Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-sm">
                <div
                  className={`flex items-center gap-2 ${
                    currentStep === "service"
                      ? "text-primary"
                      : "text-primary/70"
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                    {currentStep === "service" ? "1" : "✓"}
                  </div>
                  <span className="font-medium">Service Details</span>
                </div>

                <div
                  className={`w-10 h-1 ${
                    currentStep === "media" ? "bg-primary" : "bg-muted"
                  }`}
                />

                <div
                  className={`flex items-center gap-2 ${
                    currentStep === "media"
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      currentStep === "media"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    2
                  </div>
                  <span
                    className={`font-medium ${
                      currentStep === "media" ? "" : "text-muted-foreground"
                    }`}
                  >
                    Reference Media
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {currentStep === "service" ? (
                <Formik
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={handleSubmit}
                >
                  {({ isSubmitting, setFieldValue, values }) => (
                    <Form className="space-y-6">
                      <div className="space-y-2">
                        <label
                          htmlFor="categoryId"
                          className="text-sm font-medium"
                        >
                          Category
                        </label>
                        <Select
                          onValueChange={(value) =>
                            setFieldValue("categoryId", value)
                          }
                          value={values.categoryId}
                          disabled={categoriesLoading}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categoriesLoading ? (
                              <div className="flex items-center justify-center p-4">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                <span>Loading categories...</span>
                              </div>
                            ) : categories.length === 0 ? (
                              <div className="p-4 text-center text-sm">
                                No categories available
                              </div>
                            ) : (
                              categories.map((category) => (
                                <SelectItem
                                  key={category.id}
                                  value={category.id}
                                >
                                  {category.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <ErrorMessage name="categoryId">
                          {(msg) => (
                            <div className="text-red-500 text-sm mt-1">
                              {msg}
                            </div>
                          )}
                        </ErrorMessage>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                          Service Name
                        </label>
                        <Field
                          as={Input}
                          id="name"
                          name="name"
                          placeholder="Enter service name"
                        />
                        <ErrorMessage name="name">
                          {(msg) => (
                            <div className="text-red-500 text-sm mt-1">
                              {msg}
                            </div>
                          )}
                        </ErrorMessage>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="description"
                          className="text-sm font-medium"
                        >
                          Description
                        </label>
                        <Field
                          as={Textarea}
                          id="description"
                          name="description"
                          placeholder="Describe your service"
                          className="min-h-32"
                        />
                        <p className="text-sm text-muted-foreground">
                          Provide a detailed description of what this service
                          offers.
                        </p>
                        <ErrorMessage name="description">
                          {(msg) => (
                            <div className="text-red-500 text-sm mt-1">
                              {msg}
                            </div>
                          )}
                        </ErrorMessage>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="cover_image"
                          className="text-sm font-medium"
                        >
                          Cover Image URL
                        </label>
                        <Field
                          as={Input}
                          id="cover_image"
                          name="cover_image"
                          placeholder="Enter cover image URL"
                        />
                        <ErrorMessage name="cover_image">
                          {(msg) => (
                            <div className="text-red-500 text-sm mt-1">
                              {msg}
                            </div>
                          )}
                        </ErrorMessage>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCancel}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting || isCreating}
                        >
                          {isCreating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            "Add Reference Media"
                          )}
                        </Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              ) : (
                <Formik
                  initialValues={initialMediaValues}
                  validationSchema={mediaValidationSchema}
                  onSubmit={handleMediaSubmit}
                >
                  {({ values, errors, touched, isSubmitting }) => (
                    <Form className="space-y-6">
                      <div className="bg-muted/50 p-4 rounded-lg mb-4">
                        <p className="text-sm">
                          Your service has been created successfully! Now you
                          can add multiple media files to showcase it.
                        </p>
                      </div>

                      {/* <div className="border-2 border-dashed rounded-lg p-6 text-center mb-4">
                        <div className="flex flex-col items-center justify-center space-y-2">
                          <div className="bg-primary-foreground rounded-full p-3">
                            <Upload className="h-6 w-6 text-primary" />
                          </div>
                          <div className="text-sm font-medium">
                            Add your media URLs below
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Add images, videos, and documents to showcase your service
                          </p>
                        </div>
                      </div> */}

                      <FieldArray name="mediaItems">
                        {({ remove, push }) => (
                          <div className="space-y-4">
                            {(values.mediaItems || []).map((item, index) => (
                              <div
                                key={index}
                                className="flex gap-4 items-start border p-4 rounded-lg"
                              >
                                <div className="flex-grow space-y-4">
                                  <div>
                                    <label className="text-sm font-medium block mb-2">
                                      Media Type
                                    </label>
                                    <Select
                                      value={item.media_type}
                                      onValueChange={(value) => {
                                        const newMediaItems = [
                                          ...values.mediaItems,
                                        ];
                                        newMediaItems[index].media_type =
                                          value as
                                            | "image"
                                            | "video"
                                            | "document";
                                        // Set the field value
                                        const fieldName = `mediaItems[${index}].media_type`;
                                        const event = {
                                          target: {
                                            name: fieldName,
                                            value: value,
                                          },
                                        };
                                        // @ts-ignore - this is a hack to make Formik work with Select
                                        document
                                          .querySelector(
                                            `[name="${fieldName}"]`
                                          )
                                          ?.dispatchEvent(
                                            new CustomEvent("change", {
                                              detail: event,
                                            })
                                          );
                                      }}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select media type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem
                                          value="image"
                                          className="flex items-center"
                                        >
                                          <div className="flex items-center gap-2">
                                            <Image className="w-4 h-4" />
                                            <span>Image</span>
                                          </div>
                                        </SelectItem>
                                        <SelectItem
                                          value="video"
                                          className="flex items-center"
                                        >
                                          <div className="flex items-center gap-2">
                                            <Video className="w-4 h-4" />
                                            <span>Video</span>
                                          </div>
                                        </SelectItem>
                                        <SelectItem
                                          value="document"
                                          className="flex items-center"
                                        >
                                          <div className="flex items-center gap-2">
                                            <File className="w-4 h-4" />
                                            <span>Document</span>
                                          </div>
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Field
                                      type="hidden"
                                      name={`mediaItems[${index}].media_type`}
                                      value={item.media_type}
                                    />
                                    {touched.mediaItems &&
                                      touched.mediaItems[index] &&
                                      errors.mediaItems &&
                                      errors.mediaItems[index] &&
                                      (errors.mediaItems[index] as any)
                                        .media_type && (
                                        <div className="text-red-500 text-sm mt-1">
                                          {
                                            (errors.mediaItems[index] as any)
                                              .media_type
                                          }
                                        </div>
                                      )}
                                  </div>

                                  <div>
                                    <label className="text-sm font-medium block mb-2">
                                      {getMediaTypeLabel(item.media_type)} URL
                                    </label>
                                    <Field
                                      as={Input}
                                      name={`mediaItems[${index}].media_url`}
                                      placeholder={`Enter URL for your ${item.media_type}`}
                                    />
                                    {touched.mediaItems &&
                                      touched.mediaItems[index] &&
                                      errors.mediaItems &&
                                      errors.mediaItems[index] &&
                                      (errors.mediaItems[index] as any)
                                        .media_url && (
                                        <div className="text-red-500 text-sm mt-1">
                                          {
                                            (errors.mediaItems[index] as any)
                                              .media_url
                                          }
                                        </div>
                                      )}
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {item.media_type === "image"
                                        ? "Recommended: JPG, PNG or WebP format."
                                        : item.media_type === "video"
                                        ? "Recommended: MP4, WebM format."
                                        : "Supported formats: PDF, DOCX, XLSX."}
                                    </p>
                                  </div>
                                </div>

                                {values.mediaItems.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => remove(index)}
                                    className="mt-8"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            ))}

                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                push({ media_type: "image", media_url: "" })
                              }
                              className="w-full flex items-center justify-center gap-2"
                            >
                              <PlusCircle className="h-4 w-4" />
                              Add Another Media
                            </Button>

                            {typeof errors.mediaItems === "string" && (
                              <div className="text-red-500 text-sm mt-1">
                                {errors.mediaItems}
                              </div>
                            )}
                          </div>
                        )}
                      </FieldArray>

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCancel}
                        >
                          Skip for now
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting || isUploadingMedia}
                        >
                          {isUploadingMedia ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            "Add Media & Finish"
                          )}
                        </Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Services List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Services</CardTitle>
          <CardDescription>
            Manage the services you offer to your customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin mr-2" />
              <span>Loading services...</span>
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                You don&apos;t have any services yet. Click &quot;Create
                Service&quot; to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 overflow-y-scroll">
                {services.map((service) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="h-52">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              {service.name}
                            </CardTitle>
                            <CardDescription className="text-sm mt-1">
                              Category: {service.category || "Unknown"}
                            </CardDescription>
                          </div>
                          {service.media && service.media.length > 0 && (
                            <div className="flex -space-x-1">
                              {service.media.slice(0, 3).map((media, index) => (
                                <div
                                  key={index}
                                  className="w-6 h-6 rounded-full bg-muted flex items-center justify-center border border-background"
                                >
                                  {getMediaTypeIcon(media.media_type)}
                                </div>
                              ))}
                              {service.media.length > 3 && (
                                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs border border-background">
                                  +{service.media.length - 3}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {service.description || "No description available"}
                        </p>
                      </CardContent>
                      <CardFooter className="flex justify-between pt-0">
                        <Button
                          onClick={() => setSelectedServiceId(service.id)}
                          variant="outline"
                          size="sm"
                        >
                          Manage
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            alert("Delete functionality not implemented yet")
                          }
                        >
                          Delete
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </div>
              {services.length > 0 && (
                <div className="flex justify-between items-center mt-6">
                  <div className="text-sm text-muted-foreground">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePreviousPage}
                      disabled={!pagination.hasPrevious}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNextPage}
                      disabled={!pagination.hasNext}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
      {selectedServiceId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-h-[550px] max-w-3xl overflow-y-scroll">
            <ViewServiceMedia
              serviceId={selectedServiceId}
              onClose={() => setSelectedServiceId(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateVendorService;
