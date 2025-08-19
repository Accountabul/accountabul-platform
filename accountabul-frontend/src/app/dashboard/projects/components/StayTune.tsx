'use client';
import React from 'react';
import { motion } from 'framer-motion';

const StayTune = () => {
  return (
    <div className="flex h-screen max-w-4xl m-auto items-center justify-center bg-stone-100">
      {/* Grid overlay */}
      <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
        {Array(12).fill(0).map((_, i) => (
          <div key={i} className="border-r border-stone-200 h-full" />
        ))}
      </div>
      <div className="absolute inset-0 grid grid-rows-12 pointer-events-none">
        {Array(12).fill(0).map((_, i) => (
          <div key={i} className="border-b border-stone-200 w-full" />
        ))}
      </div>

      {/* Content container with architectural proportions */}
      <div className="relative w-full max-w-4xl px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="mb-16"
        >
          <h1 className="text-5xl font-light tracking-tight text-stone-800 mb-6">
            <span className="text-xl font-medium text-stone-400 block mb-2">01/</span>
            COMING SOON
          </h1>
          <div className="w-24 h-px bg-stone-400 mb-6" />
          <p className="text-xl text-stone-500 font-light max-w-md">
            Our architectural vision is taking shape. Minimalism. Function. Form.
          </p>
        </motion.div>

        <div className="flex items-start space-x-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="w-1/2"
          >
            {/* Architectural element */}
            <div className="relative aspect-square w-full max-w-sm">
              <motion.div
                className="absolute w-3/4 h-3/4 border border-stone-300"
                animate={{ 
                  rotate: [0, 90, 90, 0],
                  x: [0, 0, '25%', '25%'],
                  y: [0, 0, '25%', '25%'],
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 12,
                  ease: "easeInOut",
                  times: [0, 0.33, 0.66, 1]
                }}
              />
              <motion.div
                className="absolute w-1/2 h-1/2 bg-stone-200"
                animate={{ 
                  x: ['50%', '0%', '0%', '50%'],
                  y: ['50%', '50%', '0%', '0%'],
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 12,
                  ease: "easeInOut",
                  times: [0, 0.33, 0.66, 1]
                }}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="w-1/2 mt-16"
          >
            <p className="text-stone-500 mb-6 text-sm uppercase tracking-wider">
              Subscribe for updates
            </p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="Email address" 
                className="px-4 py-3 bg-transparent border-b border-stone-300 focus:border-stone-800 focus:outline-none w-full"
              />
              <button className="ml-4 px-6 py-3 bg-stone-800 hover:bg-stone-700 text-stone-100 transition duration-300 uppercase text-sm tracking-wider">
                Notify
              </button>
            </div>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 1.2, duration: 1.5, ease: "easeInOut" }}
              className="h-px bg-stone-300 mt-16 mb-6"
            />
            
            <div className="text-sm text-stone-400">
              <p>© 2025 Studio Architecture</p>
              <p className="mt-1">New York · London · Tokyo</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default StayTune;