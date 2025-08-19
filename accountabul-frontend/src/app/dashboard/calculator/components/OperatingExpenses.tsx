/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Calculator } from 'lucide-react';

interface OperatingExpensesProps {
  carryingCost: number;
  monthlyMortgage: number;
  onMonthlyExpensesChange: (expenses: number) => void;
  onReportDataChange: (data: any) => void;
}

const OperatingExpenses: React.FC<OperatingExpensesProps> = ({
  carryingCost,
  monthlyMortgage,
  onMonthlyExpensesChange,
  onReportDataChange,
}) => {
  const [repairs, setRepairs] = useState(0);
  const [utilities, setUtilities] = useState(0);
  const [homeWarranty, setHomeWarranty] = useState(0);
  const [trashRemoval, setTrashRemoval] = useState(0);
  const [landscaping, setLandscaping] = useState(0);
  const [propertyManagement, setPropertyManagement] = useState(0);
  const [propertyTaxes, setPropertyTaxes] = useState(0);
  const [homeownersInsurance, setHomeownersInsurance] = useState(0);
  const [capEx, setCapEx] = useState(0);
  const [monthlyRent, setMonthlyRent] = useState(0);

  // Use refs to store callback functions to prevent dependency issues
  const onMonthlyExpensesChangeRef = useRef(onMonthlyExpensesChange);
  const onReportDataChangeRef = useRef(onReportDataChange);

  // Update refs when callbacks change
  useEffect(() => {
    onMonthlyExpensesChangeRef.current = onMonthlyExpensesChange;
  }, [onMonthlyExpensesChange]);

  useEffect(() => {
    onReportDataChangeRef.current = onReportDataChange;
  }, [onReportDataChange]);

  useEffect(() => {
    if (monthlyRent > 0) {
      setPropertyManagement((monthlyRent * 0.1));
    } else {
      setPropertyManagement(0);
    }
  }, [monthlyRent]);

  const totalMonthlyExpenses = repairs + utilities + homeWarranty + trashRemoval + 
    landscaping + propertyManagement + propertyTaxes + homeownersInsurance + capEx;
  
  const totalYearlyExpenses = totalMonthlyExpenses * 12;
  const totalCombinedMonthlyExpenses = totalMonthlyExpenses + (carryingCost / 12) + monthlyMortgage;

  useEffect(() => {
    onMonthlyExpensesChangeRef.current(totalMonthlyExpenses);
  }, [totalMonthlyExpenses]);

  useEffect(() => {
    onReportDataChangeRef.current({
      repairs,
      utilities,
      homeWarranty,
      trashRemoval,
      landscaping,
      propertyManagement,
      propertyTaxes,
      homeownersInsurance,
      capEx,
      totalYearlyExpenses,
      monthlyRawExpenses: totalMonthlyExpenses,
    });
  }, [repairs, utilities, homeWarranty, trashRemoval, landscaping, propertyManagement, propertyTaxes, homeownersInsurance, capEx, totalYearlyExpenses, totalMonthlyExpenses]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const ExpenseRow = React.memo(({ 
    label, 
    monthly, 
    setMonthly, 
    tooltip, 
    isAutoCalculated = false 
  }: {
    label: string;
    monthly: number;
    setMonthly: (value: number) => void;
    tooltip: string;
    isAutoCalculated?: boolean;
  }) => (
    <tr className={isAutoCalculated ? 'bg-blue-50 rounded-lg' : ''}>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-2">
          <Label className="text-gray-700 font-medium">{label}</Label>
          <Tooltip>
            <TooltipTrigger className="cursor-help">
              <div className="w-4 h-4 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-green-200 transition-colors">
                ?
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-sm">{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </td>
      <td className="py-3 px-2">
        <CurrencyInput
          value={monthly}
          onChange={setMonthly}
          disabled={isAutoCalculated}
          placeholder="Enter amount"
          className={`text-sm h-10 ${isAutoCalculated ? 'bg-gray-100 opacity-75' : ''}`}
          showDollarSign={false}
        />
      </td>
      <td className="py-3 px-2 text-sm text-gray-600 font-medium">
        {formatCurrency(monthly / 30.44)}
      </td>
      <td className="py-3 pl-2 text-sm text-gray-600 font-medium">
        {formatCurrency(monthly * 12)}
      </td>
    </tr>
  ));

  return (
    <TooltipProvider>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-green-50 to-emerald-50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white rounded-t-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-green-600/20 to-teal-600/20 backdrop-blur-sm"></div>
          <CardTitle className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Section 4 – Operating Expenses Summary</h2>
              <p className="text-green-100 text-sm font-normal mt-1">Track ongoing property costs</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 bg-gradient-to-br from-gray-50/50 to-white">
          {/* Optional Rent Input for Property Management Calculation */}
          <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <Label htmlFor="monthlyRent" className="text-gray-700 font-semibold">Monthly Rent (for auto-calculating Property Management)</Label>
              <Tooltip>
                <TooltipTrigger className="cursor-help">
                  <div className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-blue-200 transition-colors">
                    ?
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs">
                  <p className="text-sm">Enter monthly rent to auto-calculate 10% property management fee</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <CurrencyInput
              id="monthlyRent"
              value={monthlyRent}
              onChange={setMonthlyRent}
              placeholder="Optional: for property management calculation"
              className="max-w-xs text-lg font-medium"
            />
          </div>

          {/* Expenses Table */}
          <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-gray-200">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-4 font-bold text-gray-700">Expense Category</th>
                  <th className="text-left py-4 px-3 font-bold text-gray-700">Monthly</th>
                  <th className="text-left py-4 px-3 font-bold text-gray-700">Daily</th>
                  <th className="text-left py-4 px-3 font-bold text-gray-700">Yearly</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <ExpenseRow
                  label="Repairs"
                  monthly={repairs}
                  setMonthly={setRepairs}
                  tooltip="Monthly repair and maintenance costs"
                />
                <ExpenseRow
                  label="Utilities"
                  monthly={utilities}
                  setMonthly={setUtilities}
                  tooltip="Water, electric, gas, internet if paid by owner"
                />
                <ExpenseRow
                  label="Home Warranty"
                  monthly={homeWarranty}
                  setMonthly={setHomeWarranty}
                  tooltip="Monthly home warranty coverage cost"
                />
                <ExpenseRow
                  label="Trash Removal"
                  monthly={trashRemoval}
                  setMonthly={setTrashRemoval}
                  tooltip="Monthly trash and recycling service costs"
                />
                <ExpenseRow
                  label="Landscaping"
                  monthly={landscaping}
                  setMonthly={setLandscaping}
                  tooltip="Lawn care and landscaping maintenance"
                />
                <ExpenseRow
                  label="Property Management"
                  monthly={propertyManagement}
                  setMonthly={setPropertyManagement}
                  tooltip="Property management fees (auto-calculated at 10% of rent if rent entered)"
                  isAutoCalculated={monthlyRent > 0}
                />
                <ExpenseRow
                  label="Property Taxes"
                  monthly={propertyTaxes}
                  setMonthly={setPropertyTaxes}
                  tooltip="Monthly property tax assessment"
                />
                <ExpenseRow
                  label="Homeowners Insurance"
                  monthly={homeownersInsurance}
                  setMonthly={setHomeownersInsurance}
                  tooltip="Monthly homeowners insurance premium"
                />
                <ExpenseRow
                  label="CapEx (Capital Expenditures)"
                  monthly={capEx}
                  setMonthly={setCapEx}
                  tooltip="Major improvements and capital expenditures"
                />
              </tbody>
            </table>
          </div>

          {/* Results */}
          <div className="mt-8 space-y-4">
            <div className="bg-gradient-to-r from-green-50 to-teal-50 p-6 rounded-lg border-2 border-green-200">
              <h3 className="text-xl font-bold text-green-800 mb-4">Raw Expenses Total</h3>
              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-sm text-gray-600">Monthly</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatCurrency(totalMonthlyExpenses)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-sm text-gray-600">Daily</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatCurrency(totalMonthlyExpenses / 30.44)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-sm text-gray-600">Yearly</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatCurrency(totalYearlyExpenses)}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-6 rounded-lg border-2 border-red-200">
              <h3 className="text-xl font-bold text-red-800 mb-4">Combined Total Cost</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Raw Expenses:</span>
                  <span>{formatCurrency(totalMonthlyExpenses)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CRC (Carrying Cost):</span>
                  <span>{formatCurrency(carryingCost / 12)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mortgage:</span>
                  <span>{formatCurrency(monthlyMortgage)}</span>
                </div>
                <hr className="border-gray-300" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total Monthly Cost:</span>
                  <span>{formatCurrency(totalCombinedMonthlyExpenses)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Total Daily Cost:</span>
                  <span>{formatCurrency(totalCombinedMonthlyExpenses / 30.44)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default OperatingExpenses;
