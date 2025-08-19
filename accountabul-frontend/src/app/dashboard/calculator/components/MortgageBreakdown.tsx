/* eslint-disable */
"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { PercentageInput } from '@/components/ui/percentage-input';
import { NumberInput } from '@/components/ui/number-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Calculator, Calendar } from 'lucide-react';

interface MortgageBreakdownProps {
  defaultPropertyPrice: number;
  defaultDownPayment: number;
  onMonthlyMortgageChange: (payment: number) => void;
  onReportDataChange: (data: any) => void;
}

const MortgageBreakdown: React.FC<MortgageBreakdownProps> = ({
  defaultPropertyPrice,
  defaultDownPayment,
  onMonthlyMortgageChange,
  onReportDataChange,
}) => {
  const [propertyPrice, setPropertyPrice] = useState(defaultPropertyPrice);
  const [downPayment, setDownPayment] = useState(defaultDownPayment);
  const [interestRate, setInterestRate] = useState(0.00);
  const [loanTermYears, setLoanTermYears] = useState(0);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setPropertyPrice(defaultPropertyPrice);
  }, [defaultPropertyPrice]);

  useEffect(() => {
    setDownPayment(defaultDownPayment);
  }, [defaultDownPayment]);

  const loanAmount = propertyPrice - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const totalPayments = loanTermYears * 12;
  
  const monthlyPayment = loanAmount > 0 && monthlyRate > 0 
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / 
      (Math.pow(1 + monthlyRate, totalPayments) - 1)
    : 0;

  const totalRepayment = monthlyPayment * totalPayments;
  const totalInterest = totalRepayment - loanAmount;

  const endDate = new Date(startDate);
  endDate.setFullYear(endDate.getFullYear() + loanTermYears);

  useEffect(() => {
    onMonthlyMortgageChange(monthlyPayment);
    
    // Update report data
    onReportDataChange({
      mortgageDownPayment: downPayment,
      interestRate,
      loanTermYears,
      startDate,
      monthlyPayment,
      totalInterest,
      totalRepayment,
    });
  }, [monthlyPayment, downPayment, interestRate, loanTermYears, startDate, totalInterest, totalRepayment]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <TooltipProvider>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-indigo-50 to-blue-50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white rounded-t-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-cyan-600/20 backdrop-blur-sm"></div>
          <CardTitle className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Section 3 – Monthly Mortgage Summary</h2>
              <p className="text-blue-100 text-sm font-normal mt-1">Calculate your monthly mortgage payment</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 bg-gradient-to-br from-gray-50/50 to-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Property Price */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="mortgagePropertyPrice" className="text-gray-700 font-semibold">Property Price</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Total purchase price of the property (synced from Section 1)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="mortgagePropertyPrice"
                value={propertyPrice}
                onChange={setPropertyPrice}
                placeholder="Property price"
                className="text-lg font-medium"
              />
            </div>

            {/* Down Payment */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="mortgageDownPayment" className="text-gray-700 font-semibold">Down Payment</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Down payment amount from Section 1 (can be adjusted)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="mortgageDownPayment"
                value={downPayment}
                onChange={setDownPayment}
                placeholder="Down payment"
                className="text-lg font-medium"
              />
            </div>

            {/* Interest Rate */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="interestRate" className="text-gray-700 font-semibold">Interest Rate</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Annual interest rate for the mortgage (e.g., 6.5 for 6.5%)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <PercentageInput
                id="interestRate"
                value={interestRate}
                onChange={setInterestRate}
                placeholder="Enter rate"
                maxValue={50}
                className="text-lg font-medium"
              />
            </div>

            {/* Loan Term */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="loanTerm" className="text-gray-700 font-semibold">Loan Term</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Length of the mortgage in years (typically 15, 20, or 30 years)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <NumberInput
                id="loanTerm"
                value={loanTermYears}
                onChange={setLoanTermYears}
                placeholder="Enter years"
                suffix="years"
                min={1}
                max={50}
                className="text-lg font-medium"
              />
            </div>

            {/* Start Date */}
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="startDate" className="text-gray-700 font-semibold">Start Date</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">When the mortgage payments begin</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="text-lg pl-10 h-12 rounded-lg border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:shadow-md transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Loan Summary */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border-2 border-blue-200">
            <h3 className="text-xl font-bold text-blue-800 mb-4">Loan Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Principal (Loan Amount)</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(loanAmount)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Interest Rate</div>
                <div className="text-lg font-semibold text-gray-900">
                  {interestRate}%
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Loan Term</div>
                <div className="text-lg font-semibold text-gray-900">
                  {loanTermYears} years
                </div>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border-2 border-green-200">
            <h3 className="text-xl font-bold text-green-800 mb-4">Payment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Monthly Payment</div>
                <div className="text-2xl font-bold text-green-900">
                  {formatCurrency(monthlyPayment)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Total Interest</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(totalInterest)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Total Repayment</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(totalRepayment)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Loan End Date</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatDate(endDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mt-6 bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between text-sm">
              <div>
                <span className="font-medium">Start:</span> {formatDate(startDate)}
              </div>
              <div>
                <span className="font-medium">End:</span> {formatDate(endDate)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default MortgageBreakdown;
