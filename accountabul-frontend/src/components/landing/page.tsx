import React from 'react'
import Herosection from './components/Herosection';
import ServiceCarousel from './components/ServiceCarousel';
import TestimonialsCarousel from './components/TestimonialsCarousel';
import FaqSection from './components/FaqSection';
import HowItsWorks from './components/HowItsWorks';

export default function Landing() {
    return (
      <div className=" overflow-x-hidden ">
        <Herosection />
        <ServiceCarousel/>
        <TestimonialsCarousel/>
        <HowItsWorks/>
        <FaqSection />
        {/* <ProcessSection/> */}
      </div>
    );
  }