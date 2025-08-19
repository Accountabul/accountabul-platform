"use client";
import React, { useEffect, useState, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import Image from 'next/image';

interface Service {
  title: string;
  image: string;
  status: string;
  offset?: boolean;
}

const services: Service[] = [
  {
    title: "Architecture Design",
    image: "https://img.freepik.com/free-photo/high-angle-plans-sketches-work_23-2148339354.jpg?t=st=1736174251~exp=1736177851~hmac=96b6d21f891420354e1b812a4c219b44c752a1b64de7d1d406282c8e8aacfb10&w=900",
    status: "Available online",
    offset: false
  },
  {
    title: "Interior Consulting",
    image: "https://img.freepik.com/free-photo/3d-room-interior-with-classic-design-furniture_23-2150895589.jpg?t=st=1736174158~exp=1736177758~hmac=86641ab6347b711fdedffc4579646ae36011b8e70d905a97517274fb98bdae5d&w=826",
    status: "Available online",
    offset: true
  },
  {
    title: "3D Visualization",
    image: "https://img.freepik.com/free-photo/architect-profession-man-looking-maquette-layout_482257-8110.jpg?t=st=1736174325~exp=1736177925~hmac=36ea5d01859ec4d09f88d24ec7a44822616c24c004ef45636723b4625484bf51&w=900",
    status: "Available online",
    offset: false
  },
  {
    title: "Project Management",
    image: "https://img.freepik.com/free-photo/diverse-colleagues-working-business-partnership-with-charts-information-data-research-planning-group-presentation-analyzing-graphs-report-with-coworkers-files-tablet-close-up_482257-48649.jpg?t=st=1736174394~exp=1736177994~hmac=52a85d3889daafe0f99ced2b092aedd487df9ddd5c6356a5897d008377e001d7&w=1060",
    status: "Available online",
    offset: true
  },
  {
    title: "Sustainability",
    image: "https://img.freepik.com/free-photo/modern-windows-airport_116348-82.jpg?t=st=1736174475~exp=1736178075~hmac=becea344a6861aa102dd6e0c5f5598bad87e599e96a9585f546d2281034b1c79&w=360",
    status: "Available online",
    offset: false
  }
];

const ServiceCarousel = () => {
  // eslint-disable-next-line
  const [_, setScrollPosition] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseOver, setIsMouseOver] = useState(false);
  const allServices = [...services, ...services, ...services];

  useEffect(() => {
    if (!containerRef.current || isMouseOver) return;

    const scrollContainer = containerRef.current;
    let animationFrameId: number;
    const scroll = () => {
      setScrollPosition(prev => {
        const newPosition = prev + 1;
        if (scrollContainer) {
          scrollContainer.scrollLeft = newPosition;
          
          // Reset scroll position when reaching the second set of items
          if (newPosition >= scrollContainer.scrollWidth / 3) {
            return 0;
          }
        }
        return newPosition;
      });
      
      animationFrameId = requestAnimationFrame(scroll);
    };

    animationFrameId = requestAnimationFrame(scroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isMouseOver]);

  return (
    <div className="w-full bg-background p-6 overflow-hidden">
      <div 
        ref={containerRef}
        className="flex gap-6 overflow-x-hidden relative"
        onMouseEnter={() => setIsMouseOver(true)}
        onMouseLeave={() => setIsMouseOver(false)}
        style={{ height: '350px' }}
      >
        {allServices.map((service, index) => (
          <div 
            key={`${service.title}-${index}`}
            className={`relative ${service.offset ? 'mt-16' : 'mt-4'} transition-all duration-500`}
          >
            <Card 
              className="w-[300px] cursor-pointer transition-transform duration-300 hover:scale-105"
            >
              <CardContent className="p-0">
                <div className="relative">
                  <Image
                    src={service.image}
                    alt={service.title}
                    width={300}
                    height={400}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-blue-500 text-white text-sm px-3 py-1 rounded-full">
                      {service.status}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="text-lg font-semibold group-hover:text-blue-500 transition-colors">
                    {service.title}
                  </h3>
                  <div className="h-1 w-0 bg-blue-500 group-hover:w-full transition-all duration-300" />
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceCarousel;