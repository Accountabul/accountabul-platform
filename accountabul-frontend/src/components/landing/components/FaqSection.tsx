"use client";
import React, { useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "Are there any fees or hidden charges associated with the Kolo Advisory Program?",
      answer: "No, there are no hidden charges. Our fee structure is transparent and will be clearly outlined during our initial consultation."
    },
    {
      question: "How does the Kolo Advisory Program work?",
      answer: "The Kolo Advisory Program provides step-by-step guidance through your home project, connecting you with verified professionals and offering expert advice throughout the process."
    },
    {
      question: "Is the Kolo Advisory Program available for all types of Home projects?",
      answer: "Yes, our program supports all types of home projects, from minor renovations to major construction work."
    },
    {
      question: "Commercial projects are a part of the Advisory program ?",
      answer: "Yes, we do support commercial projects through our Advisory program with specialized guidance and professional recommendations."
    },
    {
      question: "How can we trust the professionals recommended by the Kolo Home Advisory Program?",
      answer: "All professionals in our network undergo thorough vetting, including background checks, license verification, and performance reviews."
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  const titleVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.div 
      className="w-full bg-neutral-100"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={containerVariants}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12">
          {/* Left Column - Title and Help Section */}
          <div className="lg:col-span-4 lg:sticky lg:top-8 lg:self-start">
            <motion.h2 
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 leading-tight mb-6 sm:mb-8 md:mb-10 lg:mb-14"
              variants={titleVariants}
            >
              Frequently asked
              <br className="hidden sm:block" />
              questions
            </motion.h2>
            
            <motion.div 
              className="mt-6 sm:mt-8 lg:mt-auto"
              variants={itemVariants}
            >
              <motion.p 
                className="text-base sm:text-lg text-gray-900 mb-3"
                variants={itemVariants}
              >
                Still need help?
              </motion.p>
              <motion.a 
                href="#" 
                className="inline-flex items-center gap-2 bg-green-50 text-green-600 px-4 sm:px-6 py-2.5 sm:py-3 rounded-md hover:bg-green-100 transition-colors text-sm sm:text-base"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Phone className="w-4 h-4 sm:w-5 sm:h-5" style={{color: 'green'}} />
                Get help
              </motion.a>
            </motion.div>
          </div>

          {/* Right Column - FAQ Questions */}
          <motion.div 
            className="lg:col-span-8"
            variants={containerVariants}
          >
            <div className="space-y-3 sm:space-y-4">
              {faqs.map((faq, index) => (
                <motion.div 
                  key={index}
                  className="border-b border-gray-200 last:border-b-0"
                  variants={itemVariants}
                  custom={index}
                >
                  <motion.button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full flex justify-between items-start py-3 sm:py-4 text-left transition-colors hover:text-gray-600 group"
                    aria-expanded={openIndex === index}
                    whileHover={{ backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-sm sm:text-base lg:text-lg text-gray-900 pr-4 sm:pr-8 font-normal leading-normal group-hover:text-gray-600 transition-colors">
                      {faq.question}
                    </span>
                    <motion.div
                      whileInView={{ rotate: openIndex === index ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 flex-shrink-0 mt-1 group-hover:text-gray-900" />
                    </motion.div>
                  </motion.button>
                  
                  <AnimatePresence>
                    {openIndex === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        whileInView={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <motion.p 
                          className="text-sm sm:text-base text-gray-600 pr-4 sm:pr-8 leading-relaxed pb-3 sm:pb-4"
                          initial={{ y: -10, opacity: 0 }}
                          whileInView={{ y: 0, opacity: 1 }}
                          exit={{ y: -10, opacity: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 }}
                        >
                          {faq.answer}
                        </motion.p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default FaqSection;