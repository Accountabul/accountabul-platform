"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface Testimonial {
  id: number;
  name: string;
  quote: string;
  avatar: string;
}

const TestimonialCarousel = () => {
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "John Smith",
      quote:
        "The team's dedication to excellence and attention to detail made our project a complete success. Highly recommended!",
      avatar:
        "https://img.freepik.com/free-photo/lifestyle-people-emotions-concept-excited-good-looking-asian-girl-smiling-pleased-as-found-excellent-product-pointing-fingers-left-advertisement-looking-satisfied-recommend-promo_1258-59187.jpg?t=st=1736173931~exp=1736177531~hmac=0170f740061395b9f631d6bf332c56347cdf5301159689014c3163fac37da0b4&w=900",
    },
    {
      id: 2,
      name: "Emily Davis",
      quote:
        "Outstanding service from start to finish. They truly understand customer needs and deliver beyond expectations.",
      avatar:
        "https://img.freepik.com/free-photo/vertical-shot-happy-dark-skinned-female-with-curly-hair_273609-15519.jpg?t=st=1736173869~exp=1736177469~hmac=4eaf1f5b37c58b8f9ed0945010ef4adf6fb30f84dee18709ed59156ac141c74b&w=740",
    },
    {
      id: 3,
      name: "Michael Chen",
      quote:
        "Their innovative approach and creative solutions helped transform our vision into reality.",
      avatar:
        "https://img.freepik.com/free-photo/young-handsome-guy-wearing-pink-polo-shirt-playfully-making-wish-crossing-fingers-looking-up-standing-white-wall_141793-30984.jpg?t=st=1736173904~exp=1736177504~hmac=1d1e93fdd953378f8803907057508e9d34a668796c605c16edb48a81121014bd&w=900",
    },
    {
      id: 4,
      name: "Sarah Wilson",
      quote:
        "Exceptional quality and professionalism. The results exceeded our expectations in every way.",
      avatar:
        "https://img.freepik.com/free-photo/handsome-man-pointing-lateral_1368-5182.jpg?t=st=1736173970~exp=1736177570~hmac=cef18ac15baf5c7002f87738296b70f1643cb8fd090b12e4d96b8a092b807228&w=360",
    },
    {
      id: 5,
      name: "David Rodriguez",
      quote:
        "The attention to detail and innovative solutions provided made our project stand out. Couldn't be happier with the results.",
      avatar:
        "https://img.freepik.com/free-photo/lovely-young-woman-checked-shirt-showing-thumbs-up_141793-31311.jpg?t=st=1736174009~exp=1736177609~hmac=96864946ca03f548ae07fc49b2e7348e32ff74354f174f514c7399a583fc8676&w=826",
    },
    {
      id: 6,
      name: "Lisa Thompson",
      quote:
        "A truly remarkable experience working with this team. They brought our vision to life perfectly.",
      avatar:
        "https://img.freepik.com/free-photo/happy-dancing-woman-pointing-fingers-sideways-smiling-showing-left-right-promo-deals-giving-variants-show-variaty-choices-white-wall_176420-39084.jpg?t=st=1736174038~exp=1736177638~hmac=d5269e665b05841468c19056eccc3d776fd8433f9bc3542baa799759516b70b8&w=900",
    },
    {
      id: 7,
      name: "Alex Parker",
      quote:
        "Their expertise and professionalism made the entire process smooth and enjoyable. Highly recommended!",
      avatar:
        "https://img.freepik.com/premium-photo/sustainable-architect-designing-green-building_1168612-317788.jpg?w=360",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <div className=" bg-neutral-100 py-8 sm:py-12 md:py-16 lg:py-24 relative overflow-hidden">
      {/* Architectural grid background - Responsive columns */}
      <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 grid-rows-6">
        {Array.from({ length: 36 }).map((_, i) => (
          <div key={i} className="border-neutral-200 border-r border-b" />
        ))}
      </div>

      {/* Diagonal lines - Hidden on smaller screens */}
      <div className="hidden md:block absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full transform -rotate-45">
          <div className="absolute top-1/2 left-0 w-full h-px bg-neutral-300" />
          <div className="absolute top-1/4 left-0 w-full h-px bg-neutral-300" />
          <div className="absolute top-3/4 left-0 w-full h-px bg-neutral-300" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Responsive heading */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 mb-8 sm:mb-12 lg:mb-24 tracking-tight">
          Client
          <span className="block">Testimonials</span>
          <div className="w-16 sm:w-20 lg:w-24 h-1 bg-neutral-900 mt-2 sm:mt-4" />
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
          {/* Featured testimonial */}
          <div className="col-span-1 lg:col-span-8">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white shadow-2xl p-4 sm:p-8 lg:p-12 relative"
            >
              {/* Corner details */}
              <div className="absolute top-0 left-0 w-8 sm:w-12 lg:w-16 h-8 sm:h-12 lg:h-16">
                <div className="absolute top-0 left-0 w-full h-1 bg-neutral-900" />
                <div className="absolute top-0 left-0 h-full w-1 bg-neutral-900" />
              </div>
              <div className="absolute bottom-0 right-0 w-8 sm:w-12 lg:w-16 h-8 sm:h-12 lg:h-16">
                <div className="absolute bottom-0 right-0 w-full h-1 bg-neutral-900" />
                <div className="absolute bottom-0 right-0 h-full w-1 bg-neutral-900" />
              </div>

              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 lg:gap-8">
                <div className="relative flex-shrink-0">
                  <div className="w-16 sm:w-20 lg:w-24 h-16 sm:h-20 lg:h-24 bg-neutral-900" />
                  <div className="absolute -top-2 -left-2 w-16 sm:w-20 lg:w-24 h-16 sm:h-20 lg:h-24 overflow-hidden">
                    <motion.img
                      key={testimonials[activeIndex].avatar}
                      src={testimonials[activeIndex].avatar}
                      alt={testimonials[activeIndex].name}
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                <div className="flex-1">
                  <motion.p
                    key={testimonials[activeIndex].quote}
                    className="text-lg sm:text-xl lg:text-2xl text-neutral-600 italic mb-4 sm:mb-6 lg:mb-8"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    &quot;{testimonials[activeIndex].quote}&quot;
                  </motion.p>
                  <div className="flex items-center gap-2 sm:gap-4">
                    <div className="w-8 sm:w-12 h-px bg-neutral-900" />
                    <motion.p
                      key={testimonials[activeIndex].name}
                      className="text-base sm:text-lg font-medium text-neutral-900"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                    >
                      {testimonials[activeIndex].name}
                    </motion.p>
                  </div>
                </div>
              </div>

              {/* Progress indicator */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-neutral-200">
                <motion.div
                  className="h-full bg-neutral-900"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 6, ease: "linear" }}
                  key={activeIndex}
                />
              </div>
            </motion.div>
          </div>

          {/* Visual testimonial grid */}
          <div className="col-span-1 lg:col-span-4">
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              {testimonials.slice(0, 4).map((testimonial, index) => (
                <div
                  key={testimonial.id}
                  className={`relative overflow-hidden ${
                    index === activeIndex ? "bg-neutral-900" : "bg-white"
                  } p-2 sm:p-4 transition-colors duration-300`}
                >
                  <div className="w-8 h-8 sm:w-12 sm:h-12 overflow-hidden mb-2 sm:mb-3">
                    <Image
                      src={testimonial.avatar}
                      width={200}
                      height={200}
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p
                    className={`text-xs sm:text-sm font-medium ${
                      index === activeIndex ? "text-white" : "text-neutral-900"
                    } transition-colors duration-300`}
                  >
                    {testimonial.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCarousel;