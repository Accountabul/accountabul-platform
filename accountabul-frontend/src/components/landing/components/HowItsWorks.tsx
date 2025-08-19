'use client';

import React from 'react';
import { Compass, Pencil, Building } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import img1 from '../../assests/Conceptualization.jpg'
import img2 from '../../assests/Design Development.jpg'
import img3 from '../../assests/Execution.jpg'

interface DesignStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  items: string[];
  footer: string;
  image: string;
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3
    }
  }
};

const cardVariants = {
  hidden: { 
    opacity: 0,
    y: 50
  },
  visible: { 
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

const listItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.4
    }
  }
};

const HowItsWorks = () => {
  const steps: DesignStep[] = [
    {
      icon: <Compass className="w-8 h-8 text-stone-600" />,
      title: "Conceptualization",
      description: "Begin your architectural journey with:",
      items: [
        "Site Analysis & Context Study",
        "Client Requirements gathering",
        "Initial Design Concepts"
      ],
      footer: "Creating the foundation of your architectural vision",
      image: img1.src,
    },
    {
      icon: <Pencil className="w-8 h-8 text-stone-600" />,
      title: "Design Development",
      description: "Refining your vision through:",
      items: [
        "Detailed Floor Plans",
        "3D Visualization",
        "Material Selection"
      ],
      footer: "Bringing your architectural dreams to life",
      image: img2.src,
    },
    {
      icon: <Building className="w-8 h-8 text-stone-600" />,
      title: "Execution",
      description: "Transforming designs into reality with:",
      items: [
        "Construction Documentation",
        "Technical Specifications",
        "Project Management"
      ],
      footer: "Excellence in architectural implementation",
      image: img3.src,
    }
  ];

  return (
    <motion.section 
      className="py-16 bg-white"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4">
        <motion.h2 
          className="text-4xl font-light text-center mb-16 text-stone-800"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Our Design Process
        </motion.h2>
        
        <div className="space-y-12">
          {steps.map((step, index) => (
            <motion.div 
              key={step.title}
              className={`flex flex-col md:flex-row gap-8 items-center ${
                index % 2 === 1 ? 'md:flex-row-reverse' : ''
              }`}
              variants={cardVariants}
            >
              <div className="w-full md:w-1/2">
                <motion.div 
                  className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden rounded-lg"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    initial={{ scale: 1.1 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                  >
                    <Image
                      src={step.image}
                      alt={step.title}
                      height={300}
                      width={300}
                      className="w-full h-64 object-cover"
                    />
                  </motion.div>
                </motion.div>
              </div>

              <div className="w-full md:w-1/2">
                <motion.div 
                  className="border-0 bg-white shadow-sm hover:shadow-md transition-shadow duration-300 rounded-lg"
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="p-8">
                    <motion.div 
                      className="flex items-center gap-4 mb-6"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      {step.icon}
                      <h3 className="text-2xl font-light text-stone-800">
                        {step.title}
                      </h3>
                    </motion.div>
                    
                    <motion.p 
                      className="text-stone-600 mb-6 font-light"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                    >
                      {step.description}
                    </motion.p>
                    
                    <motion.ul 
                      className="space-y-4 mb-6"
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                    >
                      {step.items.map((item, i) => (
                        <motion.li 
                          key={i} 
                          className="flex items-start gap-3"
                          variants={listItemVariants}
                          custom={i}
                        >
                          <span className="w-1 h-1 bg-stone-400 rounded-full mt-2" />
                          <span className="text-stone-700 font-light">
                            {item}
                          </span>
                        </motion.li>
                      ))}
                    </motion.ul>
                    
                    <motion.p 
                      className="text-stone-500 font-light text-sm border-t pt-4"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                    >
                      {step.footer}
                    </motion.p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default HowItsWorks;