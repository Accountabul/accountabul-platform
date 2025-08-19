'use client';

import React, { useId } from 'react';
import { Search, MapPin, ArrowRight } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SearchSection() {
  const searchId = useId();
  const locationId = useId();

  return (
    <div className="bg-white p-4 rounded-2xl shadow-lg space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            id={searchId}
            type="text"
            placeholder="Search architectural services..."
            className="w-full pl-10 pr-4 py-6 text-lg rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors"
          />
        </div>
        <div className="relative md:w-48">
          <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            id={locationId}
            type="text"
            placeholder="Location"
            className="w-full pl-10 pr-4 py-6 text-lg rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors"
          />
        </div>
        <Button 
          type="button"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-xl transition-all hover:shadow-lg"
        >
          <span className="flex items-center gap-2">
            Search <ArrowRight className="w-5 h-5" />
          </span>
        </Button>
      </div>
    </div>
  );
}