import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText, PlayCircle, Download } from "lucide-react";
import { toast } from "sonner";
import { Image as Y } from "lucide-react";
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

interface ServiceDetailViewProps {
  serviceId: string;
  onClose?: () => void;
}

const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({ 
  serviceId, 
  onClose 
}) => {
  const [service, setService] = useState<ServiceDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);

  const fetchServiceDetails = async () => {
    setIsLoading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(`${API_BASE_URL}/services/${serviceId}/?tenant_id=${TENANT_ID}`, {
        headers: headers,
      });
      if (!response.ok) throw new Error("Failed to fetch service details");
      const data = await response.json();
      setService(data.data);
      // Set first media as selected by default
      if (data.data.media.length > 0) {
        setSelectedMedia(data.data.media[0]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching service details");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServiceDetails();
  }, [serviceId]);

  const renderMediaIcon = (mediaType: Media['mediaType']) => {
    const iconClasses = "w-6 h-6 text-gray-500 group-hover:text-black transition-colors";
    switch (mediaType) {
      case 'image':
        return <Y className={iconClasses} />;
      case 'video':
        return <PlayCircle className={iconClasses} />;
      case 'document':
        return <FileText className={iconClasses} />;
    }
  };

  const renderSelectedMedia = () => {
    if (!selectedMedia) return null;

    switch (selectedMedia.mediaType) {
      case 'image':
        return (
          <motion.img 
            src={selectedMedia.mediaUrl} 
            alt="Selected Media" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-cover"
          />
        );
      case 'video':
        return (
          <motion.video 
            controls 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full"
          >
            <source src={selectedMedia.mediaUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </motion.video>
        );
      case 'document':
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full flex flex-col items-center justify-center bg-gray-50 p-4 text-center"
          >
            <FileText className="w-10 h-10 text-gray-500 mb-2" />
            <a 
              href={selectedMedia.mediaUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Document
            </a>
          </motion.div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
        <motion.div 
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-4 rounded-lg flex flex-col items-center"
        >
          <p className="text-gray-700 text-sm">Loading...</p>
        </motion.div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
        <motion.div 
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-4 rounded-lg text-center"
        >
          <p className="text-red-500">Error loading service</p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white w-full max-w-md rounded-lg shadow-xl overflow-hidden"
      >
        {/* Service Header */}
        <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800 truncate">{service.name}</h2>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose} 
            className="text-gray-500 hover:text-black"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Main Content */}
        <div className="grid grid-rows-2 h-[400px]">
          {/* Media Display */}
          <div className="bg-gray-100 flex items-center justify-center">
            {renderSelectedMedia()}
          </div>

          {/* Description and Media Thumbnails */}
          <div className="p-4 overflow-hidden">
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
              {service.description}
            </p>

            {/* Media Thumbnails */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
              <AnimatePresence>
                {service.media.map((media) => (
                  <motion.div
                    key={media.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedMedia(media)}
                    className={`
                      flex-shrink-0 w-16 h-16 rounded-md cursor-pointer group transition-all duration-300
                      flex items-center justify-center
                      ${selectedMedia?.id === media.id 
                        ? 'ring-2 ring-black' 
                        : 'hover:ring-1 hover:ring-gray-300'}
                    `}
                  >
                    {renderMediaIcon(media.mediaType)}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ServiceDetailView;