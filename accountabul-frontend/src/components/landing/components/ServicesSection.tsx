'use client';

import React, { useState } from 'react';
import { Grid, Compass } from 'lucide-react';
import { motion } from 'framer-motion';

interface Service {
  name: string;
  icon: React.ReactNode;
  description: string;
}

const popularServices: Service[] = [
  {
    name: 'Residential',
    icon: <Grid className="w-5 h-5 sm:w-6 sm:h-6 mb-2" />,
    description: 'Custom homes & villas'
  },
  {
    name: 'Commercial',
    icon: <Compass className="w-5 h-5 sm:w-6 sm:h-6 mb-2" />,
    description: 'Offices & retail spaces'
  },
  {
    name: 'Sustainable',
    icon: <Grid className="w-5 h-5 sm:w-6 sm:h-6 mb-2" />,
    description: 'Eco-friendly designs'
  }
];

export function ServicesSection() {
  const [activeService, setActiveService] = useState<number | null>(null);
  console.log(activeService)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {popularServices.map((service, index) => (
        <motion.div
          key={service.name}
          className="relative group cursor-pointer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.2 }}
          whileHover={{ x: -8, scale: 1.05 }}
          onMouseEnter={() => setActiveService(index)}
          onMouseLeave={() => setActiveService(null)}
        >
          <motion.div 
            className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-md sm:shadow-lg"
            whileHover={{ boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
          >
            <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
              <motion.div 
                className="p-2 sm:p-3 bg-blue-50 rounded-lg sm:rounded-xl"
                whileHover={{ backgroundColor: "rgb(219 234 254)" }}
              >
                {service.icon}
              </motion.div>
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">
                  {service.name} Architecture
                </h3>
                <p className="text-sm sm:text-base text-gray-600">{service.description}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

export default ServicesSection;