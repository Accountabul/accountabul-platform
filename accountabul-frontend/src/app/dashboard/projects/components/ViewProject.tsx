/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Loader2, 
  Trash2, 
  Edit, 
  PlusCircle, 
  ImageIcon, 
  FileIcon, 
  VideoIcon, 
  XIcon 
} from "lucide-react";
import { toast } from "sonner";
import { Formik, Form, Field, ErrorMessage, FieldArray } from "formik";
import * as Yup from "yup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import Image from "next/image";
import { API_BASE_URL, TENANT_ID } from "@/app/auth/useSupabaseAuth";
import { getApiHeaders } from "@/config/api";


interface Media {
  id: string;
  mediaUrl: string;
  mediaType: "image" | "video" | "document";
}

interface ProjectDetails {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  media: Media[];
}

interface ViewProjectProps {
  projectId: string;
  onClose: () => void;
}

const MediaTypeIcon = ({ type }: { type: Media['mediaType'] }) => {
  switch (type) {
    case 'image':
      return <ImageIcon className="text-blue-500 w-6 h-6" />;
    case 'video':
      return <VideoIcon className="text-green-500 w-6 h-6" />;
    case 'document':
      return <FileIcon className="text-red-500 w-6 h-6" />;
  }
};

const ViewProject: React.FC<ViewProjectProps> = ({ projectId, onClose }) => {
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<Media | null>(null);

  const fetchProjectDetails = async () => {
    setIsLoading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/projects/${projectId}/?tenant_id=${TENANT_ID}`, {
        headers: headers
      });
      if (!response.ok) throw new Error("Failed to fetch project details");
      const data = await response.json();
      setProject(data.data);
    } catch (error) {
      console.error(error);
      toast.error("Error fetching project details");
    } finally {
      setIsLoading(false);
    }
  };

  const updateProjectDetails = async (values: Partial<ProjectDetails>) => {
    setIsUpdating(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/projects/${projectId}/?tenant_id=${TENANT_ID}`, {
        method: "PUT",
        headers: headers,
        body: JSON.stringify({
          title: values.title,
          description: values.description,
          cover_image: values.coverImage,
          is_featured: false,
        }),
      });
      if (!response.ok) throw new Error("Failed to update project");
      toast.success("Project updated successfully");
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      toast.error("Error updating project");
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteMedia = async (mediaId: string) => {
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/media/${mediaId}/?tenant_id=${TENANT_ID}`, {
        method: "DELETE",
        headers: headers
      });
      if (!response.ok) throw new Error("Failed to delete media");
      toast.success("Media deleted successfully");
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      toast.error("Error deleting media");
    }
  };

  const addMedia = async (mediaItems: { media_type: string; media_url: string }[]) => {
    setIsUploadingMedia(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/media/?tenant_id=${TENANT_ID}`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          project_id: projectId,
          image_urls: mediaItems.filter(item => item.media_type === "image").map(item => item.media_url),
          video_urls: mediaItems.filter(item => item.media_type === "video").map(item => item.media_url),
          document_urls: mediaItems.filter(item => item.media_type === "document").map(item => item.media_url),
        }),
      });
      if (!response.ok) throw new Error("Failed to add media");
      toast.success("Media added successfully");
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      toast.error("Error adding media");
    } finally {
      setIsUploadingMedia(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600 text-lg">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[500px] bg-red-50">
        <p className="text-red-600 text-lg">Error loading project details</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-xl rounded-xl">
      <Card className="w-full">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-t-xl">
          <CardTitle className="text-2xl font-bold text-gray-800 flex items-center justify-between">
            Project Details
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="hover:bg-red-100 hover:text-red-600"
            >
              <XIcon className="w-6 h-6" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <Formik
            initialValues={{
              title: project.title,
              description: project.description,
              coverImage: project.coverImage,
            }}
            validationSchema={Yup.object({
              title: Yup.string().required("Title is required"),
              description: Yup.string().required("Description is required"),
              // coverImage: Yup.string().url("Invalid URL").required("Cover image is required"),
            })}
            onSubmit={updateProjectDetails}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                      Project Title
                    </label>
                    <Field 
                      as={Input} 
                      id="title" 
                      name="title" 
                      className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <ErrorMessage name="title" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                  <div>
                    <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700 mb-2">
                      Cover Image URL
                    </label>
                    <Field 
                      as={Input} 
                      id="coverImage" 
                      name="coverImage" 
                      className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <ErrorMessage name="coverImage" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Project Description
                  </label>
                  <Field 
                    as={Textarea} 
                    id="description" 
                    name="description" 
                    rows={4}
                    className="border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <ErrorMessage name="description" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                <div className="flex justify-end gap-4">
                  <Button 
                    type="submit" 
                    disabled={isSubmitting || isUpdating}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Update Project"
                    )}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>

          {/* Media Section */}
          <div className="border-t pt-6 mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Project Media</h3>
            {project.media.length === 0 ? (
              <div className="text-center py-6 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No media added to this project yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {project.media.map((media) => (
                  <div 
                    key={media.id} 
                    className="relative group rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
                  >
                    <div className="absolute top-2 right-2 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="w-8 h-8"
                        onClick={() => deleteMedia(media.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="w-8 h-8 bg-white"
                        onClick={() => setPreviewMedia(media)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="absolute top-2 left-2 z-10">
                      <MediaTypeIcon type={media.mediaType} />
                    </div>

                    {media.mediaType === "image" && (
                      <Image
                        width={300}
                        height={300}
                        src={media.mediaUrl} 
                        alt="Media" 
                        className="w-full h-48 object-cover cursor-pointer" 
                        onClick={() => setPreviewMedia(media)}
                      />
                    )}
                    {media.mediaType === "video" && (
                      <video 
                        className="w-full h-48 object-cover cursor-pointer"
                        onClick={() => setPreviewMedia(media)}
                      >
                        <source src={media.mediaUrl} type="video/mp4" />
                      </video>
                    )}
                    {media.mediaType === "document" && (
                      <div 
                        className="h-48 bg-gray-100 flex items-center justify-center cursor-pointer"
                        onClick={() => window.open(media.mediaUrl, '_blank')}
                      >
                        <FileIcon className="w-12 h-12 text-gray-500" />
                        <span className="ml-2 text-gray-600">Open Document</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Media Section */}
          <div className="border-t pt-6 mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Add New Media</h3>
            <Formik
              initialValues={{ mediaItems: [{ media_type: "image", media_url: "" }] }}
              validationSchema={Yup.object({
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
              })}
              onSubmit={(values, { resetForm }) => {
                addMedia(values.mediaItems);
                resetForm();
              }}
            >
              {({ values, errors, touched, isSubmitting }) => (
                <Form className="space-y-6">
                  <FieldArray name="mediaItems">
                    {({ remove, push }) => (
                      <div className="space-y-4">
                        {values.mediaItems.map((item, index) => (
                          <div
                            key={index}
                            className="flex gap-4 items-center bg-gray-50 p-4 rounded-lg border"
                          >
                            <div className="flex-grow space-y-4 w-full">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Media Type
                                  </label>
                                  <Field
                                    as="select"
                                    name={`mediaItems[${index}].media_type`}
                                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                  >
                                    <option value="image">Image</option>
                                    <option value="video">Video</option>
                                    <option value="document">Document</option>
                                  </Field>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Media URL
                                  </label>
                                  <Field
                                    as={Input}
                                    name={`mediaItems[${index}].media_url`}
                                    placeholder="Enter URL for your media"
                                    className="w-full"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {touched.mediaItems &&
                                  touched.mediaItems[index] &&
                                  errors.mediaItems &&
                                  errors.mediaItems[index] && (
                                    <div className="text-red-500 text-sm mt-1 col-span-2">
                                      {Object.values(
                                        (errors.mediaItems[index] as any)
                                      ).join(", ")}
                                    </div>
                                  )}
                              </div>
                            </div>

                            {values.mediaItems.length > 1 && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="mt-6"
                                onClick={() => remove(index)}
                              >
                                <Trash2 className="h-4 w-4" />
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
                      </div>
                    )}
                  </FieldArray>

                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting || isUploadingMedia}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {isUploadingMedia ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        "Add Media"
                      )}
                    </Button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </CardContent>
      </Card>

      {/* Media Preview Dialog */}
      <Dialog open={!!previewMedia} onOpenChange={() => setPreviewMedia(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Media Preview</DialogTitle>
            <DialogDescription>Detailed view of the selected media</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center">
            {previewMedia?.mediaType === "image" && (
              <Image
                width={300}
                height={300}
                src={previewMedia.mediaUrl} 
                alt="Full size" 
                className="max-h-[70vh] max-w-full object-contain" 
              />
            )}
            {previewMedia?.mediaType === "video" && (
              <video 
                controls 
                className="max-h-[70vh] max-w-full"
              >
                <source src={previewMedia.mediaUrl} type="video/mp4" />
              </video>
            )}
            {previewMedia?.mediaType === "document" && (
              <div className="text-center">
                <FileIcon className="w-24 h-24 mx-auto text-gray-500 mb-4" />
                <a 
                  href={previewMedia.mediaUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Open Document in New Tab
                </a>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ViewProject;