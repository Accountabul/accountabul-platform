/* eslint-disable */
"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { PercentageInput } from '@/components/ui/percentage-input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CircleDollarSign, Sparkles } from 'lucide-react';

interface AllInCostBreakdownProps {
  onAllInCostChange: (cost: number) => void;
  onPropertyPriceChange: (price: number) => void;
  onDownPaymentChange: (payment: number) => void;
  onReportDataChange?: (data: any) => void;
}

const AllInCostBreakdown: React.FC<AllInCostBreakdownProps> = ({
  onAllInCostChange,
  onPropertyPriceChange,
  onDownPaymentChange,
  onReportDataChange,
}) => {
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [downPaymentPercent, setDownPaymentPercent] = useState(0);
  const [downPaymentDollar, setDownPaymentDollar] = useState(0);
  const [appraisalFee, setAppraisalFee] = useState(500);
  const [inspectionFee, setInspectionFee] = useState(500);
  const [closingCostsPercent, setClosingCostsPercent] = useState(5);
  const [closingCostsDollar, setClosingCostsDollar] = useState(0);

  // Track which field was last edited to prevent circular updates
  const lastEditedRef = useRef<'percent' | 'dollar' | null>(null);

  // Handle down payment percent changes
  useEffect(() => {
    if (lastEditedRef.current === 'percent' && purchasePrice > 0) {
      const calculatedDownPayment = (purchasePrice * downPaymentPercent) / 100;
      setDownPaymentDollar(calculatedDownPayment);
      onDownPaymentChange(calculatedDownPayment);
      lastEditedRef.current = null;
    }
  }, [purchasePrice, downPaymentPercent]);

  // Handle down payment dollar changes
  useEffect(() => {
    if (lastEditedRef.current === 'dollar' && purchasePrice > 0) {
      const calculatedPercent = (downPaymentDollar / purchasePrice) * 100;
      if (!isNaN(calculatedPercent) && calculatedPercent !== downPaymentPercent) {
        setDownPaymentPercent(calculatedPercent);
      }
      onDownPaymentChange(downPaymentDollar);
      lastEditedRef.current = null;
    }
  }, [downPaymentDollar, purchasePrice]);

  useEffect(() => {
    const calculatedClosingCosts = (purchasePrice * closingCostsPercent) / 100;
    setClosingCostsDollar(calculatedClosingCosts);
  }, [purchasePrice, closingCostsPercent]);

  useEffect(() => {
    onPropertyPriceChange(purchasePrice);
  }, [purchasePrice]);

  useEffect(() => {
    if (onReportDataChange) {
      onReportDataChange({
        purchasePrice,
        downPayment: downPaymentDollar,
        downPaymentPercent,
        appraisalFee,
        inspectionFee,
        closingCosts: closingCostsDollar,
      });
    }
  }, [purchasePrice, downPaymentDollar, downPaymentPercent, appraisalFee, inspectionFee, closingCostsDollar]);

  const allInCost = downPaymentDollar + appraisalFee + inspectionFee + closingCostsDollar;

  // Handle down payment percent changes from user input
  const handleDownPaymentPercentChange = (value: number) => {
    lastEditedRef.current = 'percent';
    setDownPaymentPercent(value);
  };

  // Handle down payment dollar changes from user input  
  const handleDownPaymentDollarChange = (value: number) => {
    lastEditedRef.current = 'dollar';
    setDownPaymentDollar(value);
  };

  useEffect(() => {
    onAllInCostChange(allInCost);
  }, [allInCost]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <TooltipProvider>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-blue-50 to-indigo-50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-t-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm"></div>
          <CardTitle className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <CircleDollarSign className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Section 1 – All-In Cost Breakdown</h2>
              <p className="text-blue-100 text-sm font-normal mt-1">Calculate your total upfront investment</p>
            </div>
            <Sparkles className="w-5 h-5 ml-auto text-yellow-300" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 bg-gradient-to-br from-gray-50/50 to-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Purchase Price */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="purchasePrice" className="text-gray-700 font-semibold">Purchase Price</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">The total purchase price of the property before any negotiations or fees</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="purchasePrice"
                value={purchasePrice}
                onChange={setPurchasePrice}
                placeholder="Enter purchase price"
                className="text-lg font-medium"
              />
            </div>

            {/* Down Payment % */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="downPaymentPercent" className="text-gray-700 font-semibold">Down Payment %</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Percentage of purchase price for down payment (typically 10-25%)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <PercentageInput
                id="downPaymentPercent"
                value={parseFloat(downPaymentPercent.toFixed(1))}
                onChange={handleDownPaymentPercentChange}
                placeholder="Enter percentage"
                maxValue={100}
                className="text-lg font-medium"
              />
            </div>

            {/* Down Payment $ */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="downPaymentDollar" className="text-gray-700 font-semibold">Down Payment $</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Dollar amount for down payment - automatically calculated from percentage or manually entered</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="downPaymentDollar"
                value={downPaymentDollar}
                onChange={handleDownPaymentDollarChange}
                placeholder="Auto-calculated"
                className="text-lg font-medium"
              />
            </div>

            {/* Appraisal Fee */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="appraisalFee" className="text-gray-700 font-semibold">Residential Appraisal Fee</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Cost for professional property appraisal (typically $300-800)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="appraisalFee"
                value={appraisalFee}
                onChange={setAppraisalFee}
                placeholder="Enter appraisal fee"
                className="text-lg font-medium"
              />
            </div>

            {/* Inspection Fee */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="inspectionFee" className="text-gray-700 font-semibold">Inspection Fee</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Cost for professional property inspection (typically $200-500)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="inspectionFee"
                value={inspectionFee}
                onChange={setInspectionFee}
                placeholder="Enter inspection fee"
                className="text-lg font-medium"
              />
            </div>

            {/* Closing Costs */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="closingCosts" className="text-gray-700 font-semibold">Closing Costs ({closingCostsPercent}%)</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Various fees and costs associated with closing the purchase (title insurance, attorney fees, etc.)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="closingCosts"
                value={closingCostsDollar}
                onChange={setClosingCostsDollar}
                placeholder="Auto-calculated"
                className="text-lg font-medium"
              />
            </div>
          </div>

          {/* Results */}
          <div className="mt-10 bg-gradient-to-r from-emerald-50 via-green-50 to-teal-50 p-8 rounded-2xl border-2 border-emerald-200 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-emerald-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
                  <CircleDollarSign className="w-5 h-5 text-white" />
                </div>
                Total All-In Cost
              </h3>
              <div className="px-4 py-2 bg-emerald-100 rounded-full">
                <span className="text-emerald-800 font-medium text-sm">Ready to Finance</span>
              </div>
            </div>
            <div className="text-5xl font-bold text-emerald-900 mb-8 text-center">
              {formatCurrency(allInCost)}
            </div>
            
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className="text-sm text-gray-600 font-medium mb-2">Monthly Breakdown</div>
                <div className="text-xl font-bold text-gray-900">
                  {formatCurrency(allInCost / 12)}
                </div>
                <div className="text-xs text-emerald-600 mt-1">Over 12 months</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className="text-sm text-gray-600 font-medium mb-2">Weekly Breakdown</div>
                <div className="text-xl font-bold text-gray-900">
                  {formatCurrency(allInCost / 52)}
                </div>
                <div className="text-xs text-emerald-600 mt-1">Over 52 weeks</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className="text-sm text-gray-600 font-medium mb-2">Daily Breakdown</div>
                <div className="text-xl font-bold text-gray-900">
                  {formatCurrency(allInCost / 365)}
                </div>
                <div className="text-xs text-emerald-600 mt-1">Over 365 days</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default AllInCostBreakdown;
