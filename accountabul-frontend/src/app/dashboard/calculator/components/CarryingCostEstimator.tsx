/* eslint-disable */
"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { PercentageInput } from '@/components/ui/percentage-input';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CircleDollarSign, TrendingUp, Clock, CreditCard, Building, Users, PiggyBank } from 'lucide-react';

interface CarryingCostEstimatorProps {
  defaultLoanAmount: number;
  onCarryingCostChange: (cost: number) => void;
  onReportDataChange: (data: any) => void;
}

const CarryingCostEstimator: React.FC<CarryingCostEstimatorProps> = ({
  defaultLoanAmount,
  onCarryingCostChange,
  onReportDataChange,
}) => {
  const [loanAmount, setLoanAmount] = useState(defaultLoanAmount);
  const [introAPR, setIntroAPR] = useState(0);
  const [introPeriod, setIntroPeriod] = useState(0);
  const [postIntroAPR, setPostIntroAPR] = useState(0);
  const [minPaymentPercent, setMinPaymentPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('');

  // Use refs to store callback functions to prevent dependency issues
  const onCarryingCostChangeRef = useRef(onCarryingCostChange);
  const onReportDataChangeRef = useRef(onReportDataChange);

  // Update refs when callbacks change
  useEffect(() => {
    onCarryingCostChangeRef.current = onCarryingCostChange;
  }, [onCarryingCostChange]);

  useEffect(() => {
    onReportDataChangeRef.current = onReportDataChange;
  }, [onReportDataChange]);

  // Payment method options with details
  const paymentMethods = [
    {
      value: 'credit-card',
      label: 'Credit Card',
      icon: CreditCard,
      description: 'Personal or business credit card',
      typicalAPR: '18-29%',
      color: 'text-blue-600'
    },
    {
      value: 'heloc',
      label: 'HELOC (Home Equity Line of Credit)',
      icon: Building,
      description: 'Line of credit secured by home equity',
      typicalAPR: '7-12%',
      color: 'text-green-600'
    },
    {
      value: 'personal-loan',
      label: 'Personal Loan',
      icon: Users,
      description: 'Unsecured personal loan from bank/lender',
      typicalAPR: '6-36%',
      color: 'text-purple-600'
    },
    {
      value: 'business-loan',
      label: 'Business Loan/Line of Credit',
      icon: Building,
      description: 'Business financing or line of credit',
      typicalAPR: '5-15%',
      color: 'text-indigo-600'
    },
    {
      value: 'hard-money',
      label: 'Hard Money Lender',
      icon: TrendingUp,
      description: 'Short-term private lending',
      typicalAPR: '10-18%',
      color: 'text-orange-600'
    },
    {
      value: 'cash-savings',
      label: 'Cash/Savings',
      icon: PiggyBank,
      description: 'Personal cash or savings account',
      typicalAPR: '0%',
      color: 'text-emerald-600'
    },
    {
      value: 'other',
      label: 'Other Financing',
      icon: CircleDollarSign,
      description: 'Alternative financing method',
      typicalAPR: 'Variable',
      color: 'text-gray-600'
    }
  ];

  const selectedMethod = paymentMethods.find(method => method.value === paymentMethod);

  useEffect(() => {
    setLoanAmount(defaultLoanAmount);
  }, [defaultLoanAmount]);

  // Auto-suggest APR based on payment method
  useEffect(() => {
    if (paymentMethod) {
      const method = paymentMethods.find(m => m.value === paymentMethod);
      if (method) {
        switch (paymentMethod) {
          case 'credit-card':
            setIntroAPR(0); // Many cards offer 0% intro
            setIntroPeriod(18); // Typical intro period
            setPostIntroAPR(24); // Typical ongoing rate
            setMinPaymentPercent(2); // Typical minimum payment
            break;
          case 'heloc':
            setIntroAPR(8.5); // Current average
            setIntroPeriod(0); // No intro period typically
            setPostIntroAPR(8.5); // Same as intro for HELOC
            setMinPaymentPercent(1); // Interest only option
            break;
          case 'personal-loan':
            setIntroAPR(12); // Mid-range
            setIntroPeriod(0); // No intro period typically
            setPostIntroAPR(12); // Same as intro for personal loans
            setMinPaymentPercent(3); // Typical payment
            break;
          case 'business-loan':
            setIntroAPR(9); // Business rates often better
            setIntroPeriod(0); // No intro period typically
            setPostIntroAPR(9); // Same as intro for business loans
            setMinPaymentPercent(2.5);
            break;
          case 'hard-money':
            setIntroAPR(12); // Short-term rate
            setIntroPeriod(0); // No intro period typically
            setPostIntroAPR(12); // Same as intro for hard money
            setMinPaymentPercent(1); // Often interest-only
            break;
          case 'cash-savings':
            setIntroAPR(0); // No interest
            setIntroPeriod(0); // No intro period
            setPostIntroAPR(0); // No interest ever
            setMinPaymentPercent(0); // No payments required
            break;
          default:
            // Don't auto-fill for 'other' - let user set their own values
            break;
        }
      }
    }
  }, [paymentMethod]);

  const monthlyCarryingCost = (loanAmount * introAPR) / 100 / 12;
  const totalCarryingCost = monthlyCarryingCost * 12;

  useEffect(() => {
    onCarryingCostChangeRef.current(totalCarryingCost);
    
    // Update report data
    onReportDataChangeRef.current({
      loanAmount,
      introAPR,
      introPeriod,
      postIntroAPR,
      minPaymentPercent,
      paymentMethod,
      paymentMethodDetails: selectedMethod ? {
        label: selectedMethod.label,
        description: selectedMethod.description,
        typicalAPR: selectedMethod.typicalAPR
      } : null,
    });
  }, [totalCarryingCost, loanAmount, introAPR, introPeriod, postIntroAPR, minPaymentPercent, paymentMethod]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <TooltipProvider>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-purple-50 to-pink-50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white rounded-t-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-rose-600/20 backdrop-blur-sm"></div>
          <CardTitle className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Section 2 – Carrying Cost (CRC) Estimator</h2>
              <p className="text-pink-100 text-sm font-normal mt-1">Calculate interest and carrying costs</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 bg-gradient-to-br from-gray-50/50 to-white">
          {/* Payment Method Selection */}
          <div className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200">
            <div className="flex items-center gap-2 mb-4">
              <Label htmlFor="paymentMethod" className="text-gray-700 font-bold text-lg">Funding Source</Label>
              <Tooltip>
                <TooltipTrigger className="cursor-help">
                  <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                    ?
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-sm">
                  <p className="text-sm">Select where you plan to get the funds for this investment. Different sources have different interest rates and terms.</p>
                </TooltipContent>
              </Tooltip>
            </div>
            
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="h-16 text-lg font-medium border-2 border-purple-300 bg-white hover:border-purple-400 focus:border-purple-500 transition-all duration-200 shadow-sm hover:shadow-md rounded-xl">
                {selectedMethod ? (
                  <div className="flex items-center gap-3 w-full">
                    <selectedMethod.icon className={`h-5 w-5 ${selectedMethod.color}`} />
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-gray-900">{selectedMethod.label}</div>
                      <div className="text-sm text-gray-600">{selectedMethod.description}</div>
                    </div>
                  </div>
                ) : (
                  <SelectValue placeholder="💳 Select your funding source..." className="text-gray-700" />
                )}
              </SelectTrigger>
              <SelectContent className="max-w-2xl bg-white border-2 border-purple-200 shadow-2xl rounded-xl">
                {paymentMethods.map((method) => {
                  const IconComponent = method.icon;
                  return (
                    <SelectItem 
                      key={method.value} 
                      value={method.value} 
                      className="py-4 px-4 cursor-pointer hover:bg-purple-50 focus:bg-purple-50 border-b border-gray-100 last:border-b-0 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-4 w-full">
                        <div className="flex-shrink-0">
                          <IconComponent className={`h-6 w-6 ${method.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-gray-900 text-base">{method.label}</div>
                          <div className="text-sm text-gray-600 mt-1">{method.description}</div>
                          <div className="text-xs text-purple-600 font-semibold mt-1 bg-purple-100 px-2 py-1 rounded-full inline-block">
                            Typical APR: {method.typicalAPR}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {/* Selected Method Info */}
            {selectedMethod && (
              <div className="mt-6 p-6 bg-gradient-to-r from-white via-purple-50 to-pink-50 rounded-2xl border-2 border-purple-300 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-md">
                    <selectedMethod.icon className={`h-8 w-8 ${selectedMethod.color}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-xl text-gray-900 mb-2">{selectedMethod.label}</h4>
                    <p className="text-gray-700 mb-3">{selectedMethod.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800">
                        💰 Typical APR: {selectedMethod.typicalAPR}
                      </span>
                      {paymentMethod === 'credit-card' && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                          🎉 Often starts with 0% intro APR
                        </span>
                      )}
                      {paymentMethod === 'heloc' && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                          🏠 Secured by home equity
                        </span>
                      )}
                      {paymentMethod === 'cash-savings' && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">
                          ✨ No interest costs
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Loan Amount */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="loanAmount" className="text-gray-700 font-semibold">All in Cost/ Loan Amount</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Amount to borrow to cover the all-in cost (synced from Section 1)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <CurrencyInput
                id="loanAmount"
                value={loanAmount}
                onChange={setLoanAmount}
                placeholder="Loan amount"
                className="text-lg font-medium"
              />
            </div>

            {/* Intro APR */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="introAPR" className="text-gray-700 font-semibold">APR %</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Introductory annual percentage rate (e.g., 0% for promotional rate)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <PercentageInput
                id="introAPR"
                value={introAPR}
                onChange={setIntroAPR}
                placeholder="Enter APR"
                maxValue={100}
                className="text-lg font-medium"
              />
            </div>

            {/* Intro Period */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="introPeriod" className="text-gray-700 font-semibold">Intro Period</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Length of introductory rate period in months</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <NumberInput
                id="introPeriod"
                value={introPeriod}
                onChange={setIntroPeriod}
                placeholder="Enter months"
                suffix="months"
                min={0}
                max={60}
                className="text-lg font-medium"
              />
            </div>

            {/* Post-Intro APR */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="postIntroAPR" className="text-gray-700 font-semibold">Post-Intro APR %</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">APR after introductory period ends (typically higher)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <PercentageInput
                id="postIntroAPR"
                value={postIntroAPR}
                onChange={setPostIntroAPR}
                placeholder="Enter APR"
                maxValue={100}
                className="text-lg font-medium"
              />
            </div>

            {/* Minimum Payment % */}
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="minPayment" className="text-gray-700 font-semibold">Monthly Minimum Payment %</Label>
                <Tooltip>
                  <TooltipTrigger className="cursor-help">
                    <div className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold hover:bg-purple-200 transition-colors">
                      ?
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">Minimum monthly payment as percentage of loan amount (typically 1-3%)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <PercentageInput
                id="minPayment"
                value={minPaymentPercent}
                onChange={setMinPaymentPercent}
                placeholder="Enter percentage"
                maxValue={10}
                className="text-lg font-medium"
              />
            </div>
          </div>

          {/* Results */}
          <div className="mt-10 space-y-6">
            <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-rose-50 p-8 rounded-2xl border-2 border-purple-200 shadow-lg">
              <h3 className="text-2xl font-bold text-purple-800 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                  <CircleDollarSign className="w-5 h-5 text-white" />
                </div>
                Carrying Cost Summary
              </h3>
              
              <div className="grid grid-cols-3 gap-6 text-center mb-6">
                <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <div className="text-sm text-gray-600 font-medium mb-2">Yearly Cost</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalCarryingCost)}
                  </div>
                  <div className="text-xs text-purple-600 mt-1">Annual carrying cost</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border-2 border-purple-200">
                  <div className="text-sm text-gray-600 font-medium mb-2">Monthly Cost</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {formatCurrency(monthlyCarryingCost)}
                  </div>
                  <div className="text-xs text-purple-600 mt-1">Monthly carrying cost</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <div className="text-sm text-gray-600 font-medium mb-2">Daily Cost</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalCarryingCost / 365)}
                  </div>
                  <div className="text-xs text-purple-600 mt-1">Daily carrying cost</div>
                </div>
              </div>

              {introPeriod > 0 && postIntroAPR > introAPR && (
                <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-6 rounded-xl border-2 border-yellow-300 shadow-md">
                  <div className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-yellow-600" />
                    <div>
                      <p className="text-yellow-800 font-bold text-lg">
                        💡 Financing Strategy Alert
                      </p>
                      <p className="text-yellow-700 mt-1">
                        Consider refinancing before {introPeriod} months to avoid the higher {postIntroAPR}% APR rate
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method Recommendations */}
              {selectedMethod && (
                <div className="mt-4 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                  <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
                    <selectedMethod.icon className={`w-5 h-5 ${selectedMethod.color}`} />
                    {selectedMethod.label} Recommendations
                  </h4>
                  <div className="text-sm text-blue-700 space-y-2">
                    {paymentMethod === 'credit-card' && (
                      <>
                        <p>• Look for 0% APR introductory offers (12-21 months)</p>
                        <p>• Consider balance transfer cards for better rates</p>
                        <p>• Plan to refinance before promotional rate expires</p>
                      </>
                    )}
                    {paymentMethod === 'heloc' && (
                      <>
                        <p>• Variable rates - monitor interest rate trends</p>
                        <p>• Interest-only payments during draw period</p>
                        <p>• Tax advantages may apply (consult tax advisor)</p>
                      </>
                    )}
                    {paymentMethod === 'personal-loan' && (
                      <>
                        <p>• Fixed rates provide payment predictability</p>
                        <p>• No collateral required but higher rates</p>
                        <p>• Compare offers from multiple lenders</p>
                      </>
                    )}
                    {paymentMethod === 'business-loan' && (
                      <>
                        <p>• Business credit may offer better terms</p>
                        <p>• Separate personal and business finances</p>
                        <p>• Consider SBA loan programs for better rates</p>
                      </>
                    )}
                    {paymentMethod === 'hard-money' && (
                      <>
                        <p>• Short-term financing (6-24 months typical)</p>
                        <p>• Fast approval but higher costs</p>
                        <p>• Plan exit strategy (refinance/sell) early</p>
                      </>
                    )}
                    {paymentMethod === 'cash-savings' && (
                      <>
                        <p>• No interest costs but opportunity cost exists</p>
                        <p>• Maintain emergency fund reserves</p>
                        <p>• Consider partial cash + financing mix</p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default CarryingCostEstimator;
