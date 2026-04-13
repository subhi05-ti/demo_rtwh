import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Calculator, TrendingUp, Clock, CheckCircle, AlertCircle, Info } from 'lucide-react';
import Header from '@/components/shared/Header';

const CostEstimation = ({ systemData, onNext, onBack }) => {
  const [costBreakdown, setCostBreakdown] = useState(null);
  const [isCalculating, setIsCalculating] = useState(true);

  useEffect(() => {
    // Simulate cost calculation
    const timer = setTimeout(() => {
      const selectedSystem = systemData?.selectedSystem;
      if (selectedSystem) {
        const baseCost = selectedSystem.id === 'basic' ? 45000 : 
                        selectedSystem.id === 'standard' ? 85000 : 150000;
        
        const costBreakdown = {
          systemCost: baseCost,
          installation: Math.round(baseCost * 0.25),
          materials: Math.round(baseCost * 0.15),
          labor: Math.round(baseCost * 0.20),
          permits: 5000,
          maintenance: Math.round(baseCost * 0.10),
          total: baseCost + Math.round(baseCost * 0.25) + Math.round(baseCost * 0.15) + Math.round(baseCost * 0.20) + 5000 + Math.round(baseCost * 0.10),
          annualSavings: selectedSystem.savings.replace('₹', '').replace(',', '').replace('/year', ''),
          paybackPeriod: selectedSystem.payback,
          roi: Math.round((parseInt(selectedSystem.savings.replace('₹', '').replace(',', '').replace('/year', '')) / (baseCost + Math.round(baseCost * 0.25) + Math.round(baseCost * 0.15) + Math.round(baseCost * 0.20) + 5000 + Math.round(baseCost * 0.10))) * 100)
        };
        
        setCostBreakdown(costBreakdown);
        setIsCalculating(false);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [systemData]);

  if (isCalculating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#135bec] mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 5: Cost Estimation</h2>
          <p className="text-gray-600">Calculating setup cost and ROI...</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const costItems = [
    { label: 'System Cost', value: costBreakdown.systemCost, icon: Calculator },
    { label: 'Installation', value: costBreakdown.installation, icon: TrendingUp },
    { label: 'Materials', value: costBreakdown.materials, icon: CheckCircle },
    { label: 'Labor', value: costBreakdown.labor, icon: Clock },
    { label: 'Permits & Licenses', value: costBreakdown.permits, icon: AlertCircle },
    { label: 'First Year Maintenance', value: costBreakdown.maintenance, icon: Info }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="cost-estimation" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Step 5: Cost Estimation</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Estimated setup cost and ROI analysis for your rainwater harvesting system
          </p>
        </div>

        {/* Selected System Summary */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {systemData?.selectedSystem?.name} - Cost Analysis
                </h2>
                <p className="text-gray-700">
                  Complete financial breakdown for your selected rainwater harvesting system
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cost Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-blue-600" />
                  Detailed Cost Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {costItems.map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-5 w-5 text-gray-600" />
                        <span className="font-medium text-gray-900">{item.label}</span>
                      </div>
                      <span className="font-bold text-gray-900">{formatCurrency(item.value)}</span>
                    </div>
                  );
                })}
                
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <span className="text-lg font-bold text-gray-900">Total Investment</span>
                    <span className="text-2xl font-bold text-blue-600">{formatCurrency(costBreakdown.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ROI Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Return on Investment Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      {formatCurrency(costBreakdown.annualSavings)}
                    </div>
                    <div className="text-sm text-gray-600">Annual Savings</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      {costBreakdown.paybackPeriod}
                    </div>
                    <div className="text-sm text-gray-600">Payback Period</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600 mb-1">
                      {costBreakdown.roi}%
                    </div>
                    <div className="text-sm text-gray-600">ROI (10 years)</div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-800 mb-1">Important Notes</h4>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        <li>• Costs may vary based on local market conditions</li>
                        <li>• Government subsidies and rebates may be available</li>
                        <li>• Maintenance costs are estimated for the first year</li>
                        <li>• ROI calculations are based on current water rates</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Financial Summary & Benefits */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Financial Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {formatCurrency(costBreakdown.total)}
                  </div>
                  <div className="text-sm text-gray-600">Total Investment</div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Annual Savings</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(costBreakdown.annualSavings)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payback Period</span>
                    <span className="font-semibold text-blue-600">
                      {costBreakdown.paybackPeriod}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">10-Year ROI</span>
                    <span className="font-semibold text-purple-600">
                      {costBreakdown.roi}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Benefits</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Reduced water bills</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Groundwater recharge</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Water independence</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Environmental impact</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Property value increase</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Next Steps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600">
                  <p className="mb-2">Ready to move forward?</p>
                  <ul className="space-y-1">
                    <li>• Connect with certified installers</li>
                    <li>• Get detailed quotes</li>
                    <li>• Schedule installation</li>
                    <li>• Apply for permits</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6 py-2"
          >
            Back to Feasibility & Design
          </Button>
          <Button
            onClick={() => onNext({ costBreakdown, systemData })}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2"
          >
            Connect with Experts
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CostEstimation;
