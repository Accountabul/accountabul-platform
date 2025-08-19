'use client';
import React from 'react'
import { Navbar } from '../navbar';
import Footer from '../footer';

const RootWrap = ({
    children,
    navbar = true,
    footer = true,
  }: {
    children: React.ReactNode;
    navbar?: boolean;
    footer?: boolean;
  }) => {
    return (
      <div className="text-black bg-white max-w-[1920px] mx-auto overflow-hidden">
            {navbar && <Navbar />}
            {children}
            {footer && <Footer />}
      </div>
    );
  };
  
  export default RootWrap;