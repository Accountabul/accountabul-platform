/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Trash2, PlusCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Formik, Form, Field, ErrorMessage, FieldArray } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import { API_BASE_URL, TENANT_ID } from "@/app/auth/useSupabaseAuth";
import { getApiHeaders } from "@/config/api";


interface Media {
  id: string;
  mediaUrl: string;
  mediaType: "image" | "video" | "document";
}

interface ServiceDetails {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  media: Media[];
}

interface ViewServiceProps {
  serviceId: string;
  onClose: () => void;
}

const ViewService: React.FC<ViewServiceProps> = ({ serviceId, onClose }) => {
  const [service, setService] = useState<ServiceDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const fetchServiceDetails = async () => {
    setIsLoading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/services/${serviceId}/?tenant_id=${TENANT_ID}`, {
       headers: headers
      });
      if (!response.ok) throw new Error("Failed to fetch service details");
      const data = await response.json();
      setService(data.data);
    } catch (error) {
      console.error(error);
      toast.error("Error fetching service details");
    } finally {
      setIsLoading(false);
    }
  };

  const updateServiceDetails = async (values: Partial<ServiceDetails>) => {
    setIsUpdating(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/services/${serviceId}/?tenant_id=${TENANT_ID}`, {
        method: "PUT",
        headers:headers,
        body: JSON.stringify({
          title: values.name,
          description: values.description,
          cover_image: values.coverImage,
          is_featured: false,
        }),
      });
      if (!response.ok) throw new Error("Failed to update service");
      toast.success("Service updated successfully");
      fetchServiceDetails();
    } catch (error) {
      console.error(error);
      toast.error("Error updating service");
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
      fetchServiceDetails();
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
          service_id: serviceId,
          image_urls: mediaItems.filter(item => item.media_type === "image").map(item => item.media_url),
          video_urls: mediaItems.filter(item => item.media_type === "video").map(item => item.media_url),
          document_urls: mediaItems.filter(item => item.media_type === "document").map(item => item.media_url),
        }),
      });
      if (!response.ok) throw new Error("Failed to add media");
      toast.success("Media added successfully");
      fetchServiceDetails();
    } catch (error) {
      console.error(error);
      toast.error("Error adding media");
    } finally {
      setIsUploadingMedia(false);
    }
  };

  useEffect(() => {
    fetchServiceDetails();
  }, [serviceId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[500px] bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return <div className="p-4 text-red-500">Error loading service details</div>;
  }

  return (
    <div className="bg-white shadow-lg rounded-xl overflow-hidden max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Service Details</h2>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose} 
          className="text-white hover:bg-white/20 transition-colors"
        >
          <X className="h-6 w-6" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        <Formik
          initialValues={{
            title: service.name,
            description: service.description,
            coverImage: service.coverImage,
          }}
          validationSchema={Yup.object({
            title: Yup.string().required("Title is required"),
            description: Yup.string().required("Description is required"),
            // coverImage: Yup.string().url("Invalid URL").required("Cover image is required"),
          })}
          onSubmit={updateServiceDetails}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <Field 
                    as={Input} 
                    id="title" 
                    name="title" 
                    className="w-full border-gray-300 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <ErrorMessage name="coverImage" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <Field 
                  as={Textarea} 
                  id="description" 
                  name="description" 
                  className="w-full border-gray-300 focus:ring-blue-500 focus:border-blue-500 min-h-[120px]"
                />
                <ErrorMessage name="description" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              <div className="flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                >
                  Cancel
                </Button>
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
                    "Update Service"
                  )}
                </Button>
              </div>
            </Form>
          )}
        </Formik>

        {/* Existing Media Section */}
        <div className="border-t pt-6 mt-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Existing Media</h3>
          {service.media.length === 0 ? (
            <div className="text-center text-gray-500 bg-gray-50 p-6 rounded-lg">
              No media items added yet
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {service.media.map((media) => (
                <div 
                  key={media.id} 
                  className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative">
                    {media.mediaType === "image" && (
                      <Image
                        width={300}
                        height={300}
                        src={media.mediaUrl} 
                        alt="Media" 
                        className="w-full h-48 object-cover" 
                      />
                    )}
                    {media.mediaType === "video" && (
                      <video 
                        controls 
                        className="w-full h-48 object-cover"
                      >
                        <source src={media.mediaUrl} type="video/mp4" />
                      </video>
                    )}
                    {media.mediaType === "document" && (
                      <div className="h-48 bg-gray-100 flex items-center justify-center">
                        <a 
                          href={media.mediaUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-blue-500 underline"
                        >
                          View Document
                        </a>
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Button
                        variant="destructive"
                        size="icon"
                        className="bg-red-500/80 hover:bg-red-600/90 text-white"
                        onClick={() => deleteMedia(media.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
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
              <Form className="space-y-6 bg-gray-50 p-6 rounded-lg">
                <FieldArray name="mediaItems">
                  {({ remove, push }) => (
                    <div className="space-y-4">
                      {values.mediaItems.map((item, index) => (
                        <div
                          key={index}
                          className="grid md:grid-cols-3 gap-4 items-end bg-white p-4 rounded-lg shadow-sm border"
                        >
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Media Type
                            </label>
                            <Field
                              as="select"
                              name={`mediaItems[${index}].media_type`}
                              className="w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="image">Image</option>
                              <option value="video">Video</option>
                              <option value="document">Document</option>
                            </Field>
                            {touched.mediaItems &&
                              touched.mediaItems[index] &&
                              errors.mediaItems &&
                              errors.mediaItems[index] &&
                              (errors.mediaItems[index] as any).media_type && (
                                <div className="text-red-500 text-sm mt-1">
                                  {(errors.mediaItems[index] as any).media_type}
                                </div>
                              )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Media URL
                            </label>
                            <Field
                              as={Input}
                              name={`mediaItems[${index}].media_url`}
                              placeholder="Enter URL for your media"
                              className="w-full border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            />
                            {touched.mediaItems &&
                              touched.mediaItems[index] &&
                              errors.mediaItems &&
                              errors.mediaItems[index] &&
                              (errors.mediaItems[index] as any).media_url && (
                                <div className="text-red-500 text-sm mt-1">
                                  {(errors.mediaItems[index] as any).media_url}
                                </div>
                              )}
                          </div>

                          <div className="flex items-end gap-2">
                            {values.mediaItems.length > 1 && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => remove(index)}
                                className="mb-1"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          push({ media_type: "image", media_url: "" })
                        }
                        className="w-full flex items-center justify-center gap-2 border-dashed border-2 border-gray-300 hover:border-blue-500 transition-colors"
                      >
                        <PlusCircle className="h-4 w-4" />
                        Add Another Media
                      </Button>

                      {typeof errors.mediaItems === "string" && (
                        <div className="text-red-500 text-sm mt-1 text-center">
                          {errors.mediaItems}
                        </div>
                      )}
                    </div>
                  )}
                </FieldArray>

                <div className="flex justify-end mt-4">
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
      </div>
    </div>
  );
};

export default ViewService;