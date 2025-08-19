"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import {
  API_BASE_URL,
  getEffectiveRole,
  getUserRoleData,
  TENANT_ID,
} from "@/app/auth/useSupabaseAuth";
import { useDispatch } from "react-redux";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Trash2,
  AlertCircle,
  X,
  PlusCircle,
  ChevronRight,
  ChevronLeft,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import ViewProject from "./ViewProject";
import { getApiHeaders } from "@/config/api";

// Define project interface
interface Project {
  id: string;
  title: string;
  description: string;
  is_active: boolean;
  vendor_id: string;
  created_at: string;
  updated_at: string;
  media?: Media[];
}

// Define media interface
interface Media {
  id: string;
  project_id: string;
  media_type: "image" | "video" | "document";
  media_url: string;
  created_at: string;
}

// Form values interface
interface ProjectFormValues {
  name: string;
  description: string;
  cover_image: string; // New field for cover image URL
}

interface MediaFormValues {
  mediaItems: {
    media_type: "image" | "video" | "document";
    media_url: string;
  }[];
}

// const initialMediaValues: MediaFormValues = {
//   mediaItems: [{ media_type: "image", media_url: "" }],
// };

// Validation schema for project
const validationSchema = Yup.object({
  name: Yup.string()
    .min(3, "Project name must be at least 3 characters")
    .required("Project name is required"),
  description: Yup.string()
    .min(10, "Description must be at least 10 characters")
    .required("Description is required"),
  // cover_image: Yup.string()
  //   .url("Must be a valid URL")
  //   .required("Cover image URL is required"), // Validation for cover_image
});

// Validation schema for media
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
});

// Helper functions for media management
const addMedia = async (projectId: string, media: MediaFormValues) => {
  const headers = await getApiHeaders();
  const response = await fetch(
    `${API_BASE_URL}/media/?tenant_id=${TENANT_ID}`,
    {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        project_id: projectId,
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

const CreateVendorProject: React.FC = () => {
  const { vendor } = getUserRoleData();
  const effectiveRole = getEffectiveRole();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<"project" | "media">(
    "project"
  );
  const [newProjectId, setNewProjectId] = useState<string | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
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
  const initialValues: ProjectFormValues = {
    name: "",
    description: "",
    cover_image: "", // Initialize cover_image
  };

  // Check if user has appropriate role
  const hasAccess = effectiveRole === "vendor";

  useEffect(() => {
    if (hasAccess && vendor?.id) {
      fetchVendorProjects();
    }
  }, [hasAccess, vendor?.id]);

  const fetchVendorProjects = async (url = null) => {
    if (!vendor?.id) return;

    const headers = await getApiHeaders();

    setIsLoading(true);
    try {
      // Use the provided URL or construct the default one
      const apiUrl =
        url ||
        `${API_BASE_URL}/projects/?tenant_id=${TENANT_ID}&vendor_id=${vendor.id}`;

      const response = await fetch(apiUrl, { headers: headers });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();

      // Update projects state
      setProjects(data.data.results);

      // Update pagination state
      setPagination({
        currentPage: url ? pagination.currentPage : 1,
        totalPages: Math.ceil(data.data.count / 10),
        hasNext: !!data.data.next,
        hasPrevious: !!data.data.previous,
        nextUrl: data.data.next,
        previousUrl: data.data.previous,
      });
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      toast.error("Error fetching projects", {
        description: "Could not load your projects. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add these functions to handle navigation
  const handleNextPage = () => {
    if (pagination.nextUrl) {
      fetchVendorProjects(pagination.nextUrl);
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (pagination.previousUrl) {
      fetchVendorProjects(pagination.previousUrl);
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    }
  };

  const handleSubmit = async (
    values: ProjectFormValues,
    { resetForm }: FormikHelpers<ProjectFormValues>
  ) => {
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
        `${API_BASE_URL}/projects/?tenant_id=${TENANT_ID}`,
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify({
            title: values.name,
            description: values.description,
            cover_image: values.cover_image,
            is_active: true,
            vendor_id: vendor.id,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create project");
      }

      const responseData = await response.json();

      toast.success("Project created", {
        description: "Now you can add media to your project",
      });

      // Store the new project ID and move to media upload step
      setNewProjectId(responseData.data.id);
      setCurrentStep("media");
    } catch (error) {
      console.error("Failed to create project:", error);
      toast.error("Error creating project", {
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
    if (!newProjectId) {
      toast.error("Error", {
        description: "Project ID not found",
      });
      return;
    }

    setIsUploadingMedia(true);
    try {
      await addMedia(newProjectId, values);

      toast.success("Media added", {
        description: `Successfully added ${values.mediaItems.length} media item(s) to your project`,
      });

      resetForm();
      setShowForm(false);
      setCurrentStep("project");
      setNewProjectId(null);
      fetchVendorProjects();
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

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    const headers = await getApiHeaders();

    setIsDeleting(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/projects/${projectToDelete}/?tenant_id=${TENANT_ID}`,
        {
          method: "DELETE",
          headers: headers
        }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      toast.success("Project deleted", {
        description: "The project has been permanently removed",
      });

      // Refresh the projects list
      fetchVendorProjects();
    } catch (error) {
      console.error("Failed to delete project:", error);
      toast.error("Error deleting project", {
        description: "Could not delete the project. Please try again later.",
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
      setProjectToDelete(null);
    }
  };

  const handleCancel = () => {
    // If in media step, go back to project step
    if (currentStep === "media" && newProjectId) {
      const confirmCancel = window.confirm(
        "Are you sure you want to cancel? Your project has been created but no media will be added. You can add media later from the Manage page."
      );

      if (confirmCancel) {
        setCurrentStep("project");
        setNewProjectId(null);
        setShowForm(false);
        fetchVendorProjects();
      }
    } else {
      // Just close the form
      setShowForm(false);
      setCurrentStep("project");
      setNewProjectId(null);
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

  const confirmDelete = (projectId: string) => {
    setProjectToDelete(projectId);
    setShowDeleteDialog(true);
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
        <h1 className="text-3xl font-bold">Vendor Projects</h1>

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
              Create Project
            </>
          )}
        </Button>
      </div>

      {/* Create Project & Media Upload Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                {/* <div>
                  <CardTitle>
                    {currentStep === "project"
                      ? "Create New Project"
                      : "Add Media to Your Project"}
                  </CardTitle>
                  <CardDescription>
                    {currentStep === "project"
                      ? "Fill out the form below to create a new project portfolio."
                      : "Add images, videos, or documents to showcase your project."}
                  </CardDescription>
                </div> */}
                <div className="flex items-center gap-2 text-sm">
                  <div
                    className={`flex items-center gap-2 ${
                      currentStep === "project"
                        ? "text-primary"
                        : "text-primary/70"
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                      {currentStep === "project" ? "1" : "✓"}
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
              </div>
            </CardHeader>
            <CardContent>
              {currentStep === "project" ? (
                <Formik
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={handleSubmit}
                >
                  {({ isSubmitting }) => (
                    <Form className="space-y-6">
                      <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                          Project Name
                        </label>
                        <Field
                          as={Input}
                          id="name"
                          name="name"
                          placeholder="Enter project name"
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
                          placeholder="Describe your project"
                          className="min-h-32"
                        />
                        <p className="text-sm text-muted-foreground">
                          Provide a detailed description of what this project
                          entails.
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
                  initialValues={{
                    mediaItems: [{ media_type: "image", media_url: "" }],
                  }}
                  validationSchema={mediaValidationSchema}
                  onSubmit={handleMediaSubmit}
                >
                  {({ values, errors, touched, isSubmitting }) => (
                    <Form className="space-y-6">
                      <div className="bg-muted/50 p-4 rounded-lg mb-4">
                        <p className="text-sm">
                          Your project has been created successfully! Now you
                          can add multiple media files to showcase it.
                        </p>
                      </div>

                      <FieldArray name="mediaItems">
                        {({ remove, push }) => (
                          <div className="space-y-4">
                            {values.mediaItems?.map((item, index) => (
                              <div
                                key={index}
                                className="flex gap-4 items-start border p-4 rounded-lg"
                              >
                                <div className="flex-grow space-y-4">
                                  <div>
                                    <label className="text-sm font-medium block mb-2">
                                      Media Type
                                    </label>
                                    <Field
                                      as="select"
                                      name={`mediaItems[${index}].media_type`}
                                      className="w-full"
                                    >
                                      <option value="image">Image</option>
                                      <option value="video">Video</option>
                                      <option value="document">Document</option>
                                    </Field>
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
                                      Media URL
                                    </label>
                                    <Field
                                      as={Input}
                                      name={`mediaItems[${index}].media_url`}
                                      placeholder="Enter URL for your media"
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

      {/* Projects List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Projects</CardTitle>
          <CardDescription>
            Manage your portfolio of completed projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin mr-2" />
              <span>Loading projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                You don&apos;t have any projects yet. Click &quot;Create
                Project&quot; to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((project) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="h-52">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              {project.title}
                            </CardTitle>
                            {/* <CardDescription className="text-sm mt-1">
                            Created:{" "}
                            {new Date(project.created_at).toLocaleDateString()}
                          </CardDescription> */}
                          </div>
                          {project.media && project.media.length > 0 && (
                            <div className="flex -space-x-1">
                              {project.media.slice(0, 3).map((media, index) => (
                                <div
                                  key={index}
                                  className="w-6 h-6 rounded-full bg-muted flex items-center justify-center border border-background"
                                >
                                  {getMediaTypeIcon(media.media_type)}
                                </div>
                              ))}
                              {project.media.length > 3 && (
                                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs border border-background">
                                  +{project.media.length - 3}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {project.description || "No description available"}
                        </p>
                      </CardContent>
                      <CardFooter className="flex justify-between pt-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedProjectId(project.id)}
                        >
                          Manage
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex items-center gap-1"
                          onClick={() => confirmDelete(project.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </div>
              {projects.length > 0 && (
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Confirm Project Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this project? This action cannot
              be undone and all associated media will also be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProject}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Project"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {selectedProjectId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-h-[550px] max-w-3xl overflow-y-scroll">
            <ViewProject
              projectId={selectedProjectId}
              onClose={() => setSelectedProjectId(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateVendorProject;
