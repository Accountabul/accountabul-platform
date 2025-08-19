/* eslint-disable */
"use client";
import React, { useState} from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CircleDollarSign, FileDown, TrendingUp } from 'lucide-react';
import { generatePDFReport } from '@/utils/pdfGenerator';

// interface IncomeROIProps {
//   allInCost: number;
//   totalMonthlyExpenses: number;
//   reportData?: any; // We'll pass all the data needed for the PDF
// }

const IncomeROI = ({
  allInCost,
  totalMonthlyExpenses,
  reportData,
}: any) => {
  const [numberOfUnits, setNumberOfUnits] = useState(0);
  const [rentPerUnit, setRentPerUnit] = useState(0);
  const [pets, setPets] = useState(0);
  const [parking, setParking] = useState(0);
  const [laundry, setLaundry] = useState(0);
  const [storage, setStorage] = useState(0);

  const totalMonthlyRent = numberOfUnits * rentPerUnit;
  const totalAdditionalIncome = pets + parking + laundry + storage;
  const totalMonthlyIncome = totalMonthlyRent + totalAdditionalIncome;
  const totalYearlyIncome = totalMonthlyIncome * 12;

  const monthlyNOI = totalMonthlyIncome - totalMonthlyExpenses;
  const yearlyNOI = monthlyNOI * 12;
  
  const roi = allInCost > 0 ? (yearlyNOI / allInCost) * 100 : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getRoiColor = (roi: number) => {
    if (roi >= 15) return 'bg-green-500';
    if (roi >= 10) return 'bg-yellow-500';
    if (roi >= 5) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getRoiLabel = (roi: number) => {
    if (roi >= 15) return 'Excellent';
    if (roi >= 10) return 'Good';
    if (roi >= 5) return 'Fair';
    return 'Poor';
  };

  const handleGenerateReport = () => {
    if (reportData) {
      generatePDFReport({
        ...reportData,
        numberOfUnits,
        rentPerUnit,
        pets,
        parking,
        laundry,
        storage,
        totalMonthlyIncome,
        totalYearlyIncome,
        totalMonthlyExpenses,
        monthlyNOI,
        yearlyNOI,
        roi,
      });
    }
  };

  return (
    <TooltipProvider>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-yellow-50 to-orange-50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 text-white rounded-t-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/20 to-red-600/20 backdrop-blur-sm"></div>
          <CardTitle className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Section 5 – Projected Income & ROI</h2>
              <p className="text-orange-100 text-sm font-normal mt-1">Calculate rental income and returns</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 bg-gradient-to-br from-gray-50/50 to-white">
          {/* Rental Income Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-green-600" />
                Rental Income
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="numberOfUnits" className="text-gray-700 font-semibold">Number of Units</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Total number of rental units in the property</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <NumberInput
                  id="numberOfUnits"
                  value={numberOfUnits}
                  onChange={setNumberOfUnits}
                  placeholder="Enter units"
                  suffix="units"
                  min={0}
                  max={100}
                  className="text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="rentPerUnit" className="text-gray-700 font-semibold">Rent Per Unit</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Monthly rent amount per unit</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CurrencyInput
                  id="rentPerUnit"
                  value={rentPerUnit}
                  onChange={setRentPerUnit}
                  placeholder="Monthly rent per unit"
                  className="text-lg font-medium"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-blue-600" />
                Additional Income
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="pets" className="text-gray-700 font-semibold">Pets (Monthly)</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Monthly pet fees</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CurrencyInput
                  id="pets"
                  value={pets}
                  onChange={setPets}
                  placeholder="Pet fees"
                  className="text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="parking" className="text-gray-700 font-semibold">Parking (Monthly)</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Monthly parking fees</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CurrencyInput
                  id="parking"
                  value={parking}
                  onChange={setParking}
                  placeholder="Parking fees"
                  className="text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="laundry" className="text-gray-700 font-semibold">Laundry (Monthly)</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Monthly laundry income</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CurrencyInput
                  id="laundry"
                  value={laundry}
                  onChange={setLaundry}
                  placeholder="Laundry income"
                  className="text-lg font-medium"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="storage" className="text-gray-700 font-semibold">Storage (Monthly)</Label>
                  <Tooltip>
                    <TooltipTrigger className="cursor-help">
                      <div className="w-5 h-5 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-orange-200 transition-colors">
                        ?
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <p className="text-sm">Monthly storage unit fees</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CurrencyInput
                  id="storage"
                  value={storage}
                  onChange={setStorage}
                  placeholder="Storage fees"
                  className="text-lg font-medium"
                />
              </div>
            </div>
          </div>

          {/* Income Summary */}
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-lg border-2 border-emerald-200 mb-6">
            <h3 className="text-xl font-bold text-emerald-800 mb-4">Income Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Monthly Income</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(totalMonthlyIncome)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Rent: {formatCurrency(totalMonthlyRent)} + Other: {formatCurrency(totalAdditionalIncome)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Yearly Income</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(totalYearlyIncome)}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-600">Daily Income</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(totalYearlyIncome / 365)}
                </div>
              </div>
            </div>
          </div>

          {/* NOI & ROI */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border-2 border-blue-200">
            <h3 className="text-xl font-bold text-blue-800 mb-4">Net Operating Income & ROI</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-sm text-gray-600">Monthly Income</div>
                  <div className="text-lg font-semibold text-green-600">
                    +{formatCurrency(totalMonthlyIncome)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-sm text-gray-600">Monthly Expenses</div>
                  <div className="text-lg font-semibold text-red-600">
                    -{formatCurrency(totalMonthlyExpenses)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow border-2 border-blue-200">
                  <div className="text-sm text-gray-600">Monthly NOI</div>
                  <div className={`text-xl font-bold ${monthlyNOI >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(monthlyNOI)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-600 mb-2">Return on Investment</div>
                  <Badge className={`${getRoiColor(roi)} text-white text-2xl px-6 py-3 rounded-full`}>
                    {roi.toFixed(2)}%
                  </Badge>
                  <div className="text-sm text-gray-600 mt-2">
                    {getRoiLabel(roi)}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Based on All-In Cost: {formatCurrency(allInCost)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-white rounded-lg border">
              <h4 className="font-semibold text-gray-800 mb-2">ROI Calculation:</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Annual NOI: {formatCurrency(yearlyNOI)}</div>
                <div>÷ All-In Cost: {formatCurrency(allInCost)}</div>
                <div>× 100 = <span className="font-bold">{roi.toFixed(2)}%</span></div>
              </div>
            </div>
          </div>

          {/* PDF Generation Button */}
          <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-800 mb-4">Generate Deal Report</h3>
              <p className="text-sm text-gray-600 mb-4">
                Export a comprehensive PDF summary of your real estate investment analysis
              </p>
              <Button 
                onClick={handleGenerateReport}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
                disabled={!reportData}
              >
                <FileDown className="w-4 h-4 mr-2" />
                📄 Generate Report (PDF)
              </Button>
              {!reportData && (
                <p className="text-xs text-red-500 mt-2">
                  Complete all sections to generate report
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default IncomeROI;
