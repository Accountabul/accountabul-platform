'use client';
import ArchitectureDashboardLayout from '@/components/dashboard-layout';
import React from 'react';

const TESTING = ({ children }: { children: React.ReactNode }) => {
  return (
      <ArchitectureDashboardLayout>{children}</ArchitectureDashboardLayout>
  );
};

export default TESTING;