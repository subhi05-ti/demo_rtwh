import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Crown, 
  FileText, 
  BarChart3, 
  Download, 
  Star, 
  Check, 
  X, 
  Zap,
  Shield,
  Droplets,
  TrendingUp,
  Calendar,
  MapPin,
  Home,
  DollarSign
} from 'lucide-react';
import Header from '@/components/shared/Header';

const PremiumFeatures = ({ systemData, onBack, onComplete }) => {
  const [showPremiumModal, setShowPremiumModal] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly',
      price: '₹299',
      period: '/month',
      features: [
        'Unlimited assessments',
        'Detailed PDF reports',
        'Personal dashboard',
        'Priority support',
        'Mobile app access'
      ],
      popular: false
    },
    {
      id: 'yearly',
      name: 'Yearly',
      price: '₹2,999',
      period: '/year',
      originalPrice: '₹3,588',
      savings: 'Save 17%',
      features: [
        'Everything in Monthly',
        'Advanced analytics',
        'Custom recommendations',
        'Expert consultations',
        'Installation support'
      ],
      popular: true
    }
  ];

  const dashboardData = {
    projectName: systemData?.householdData?.projectName || 'Smart Home RWH Project',
    location: systemData?.householdData?.location || 'Mumbai, Maharashtra',
    systemName: systemData?.selectedSystem?.name || 'AquaHarvest Pro',
    annualSavings: systemData?.selectedSystem?.savings || '₹32,000/year',
    paybackPeriod: systemData?.selectedSystem?.payback || '7.0 years',
    roiPercentage: '14.2%',
    carbonFootprint: '2.4 tons CO₂/year',
    waterSaved: '18,500L/month'
  };

  const handleSubscribe = () => {
    setIsSubscribed(true);
    setShowPremiumModal(false);
  };

  const handleSkipPremium = () => {
    setShowPremiumModal(false);
  };

  const generatePDFReport = () => {
    // Simulate PDF generation
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${dashboardData.projectName}_RWH_Assessment_Report.pdf`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="premium" />
      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
            <div className="p-8">
              {/* Close button */}
              <button
                aria-label="Close premium modal"
                onClick={() => setShowPremiumModal(false)}
                className="absolute top-4 right-4 rounded-full p-2 hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-600" />
              </button>
              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full mb-4">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Unlock Your Personalized RWH Dashboard</h2>
                <p className="text-gray-600 text-lg">Access your in-depth RWH analysis and insights</p>
              </div>

              {/* Plan Toggle */}
              <div className="flex justify-center mb-8">
                <div className="bg-gray-100 p-1 rounded-lg flex">
                  {plans.map((plan) => (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`px-6 py-2 rounded-md font-medium transition-all ${
                        selectedPlan === plan.id
                          ? 'bg-white text-[#135bec] shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {plan.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plans */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {plans.map((plan) => (
                  <Card 
                    key={plan.id}
                    className={`relative ${
                      plan.popular ? 'ring-2 ring-[#135bec] shadow-lg' : 'border-gray-200'
                    } ${selectedPlan === plan.id ? 'ring-2 ring-[#135bec]' : ''}`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <div className="bg-[#135bec] text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          Most Popular
                        </div>
                      </div>
                    )}
                    
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <div className="mt-4">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                          <span className="text-gray-600">{plan.period}</span>
                        </div>
                        {plan.originalPrice && (
                          <div className="mt-1">
                            <span className="text-gray-500 line-through text-sm">{plan.originalPrice}</span>
                            <span className="text-green-600 text-sm font-medium ml-2">{plan.savings}</span>
                          </div>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent>
                      <ul className="space-y-3 mb-6">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-3">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        onClick={() => {
                          setSelectedPlan(plan.id);
                          handleSubscribe();
                        }}
                        className={`w-full ${
                          plan.popular
                            ? 'bg-[#135bec] hover:bg-[#104ab8] text-white'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                        }`}
                      >
                        Choose {plan.name}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Features Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900">Detailed Reports</h3>
                  <p className="text-sm text-gray-600">Detailed RWH Assessment Reports</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <BarChart3 className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900">Analytics Dashboard</h3>
                  <p className="text-sm text-gray-600">Dynamic RWH Performance Tracking</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Shield className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900">Expert Support</h3>
                  <p className="text-sm text-gray-600">Dedicated RWH Expert Support</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  onClick={handleSkipPremium}
                  className="px-8"
                >
                  Skip for now
                </Button>
                <Button
                  onClick={handleSubscribe}
                  className="bg-[#135bec] hover:bg-[#104ab8] text-white px-8"
                >
                  Get Premium Access
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#135bec]/10 rounded-lg">
              <BarChart3 className="h-6 w-6 text-[#135bec]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Assessment Complete</h1>
              <p className="text-sm text-gray-600">Your personalized rainwater harvesting analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Step 6 of 6</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Success Banner */}
        <Card className="mb-8 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Assessment Complete!</h2>
                <p className="text-gray-700 mb-4">
                  We've analyzed your property and recommend the <strong>{dashboardData.systemName}</strong> system. 
                  This system will save you <strong>{dashboardData.annualSavings}</strong> annually with a payback period of <strong>{dashboardData.paybackPeriod}</strong>.
                </p>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="text-blue-700">ROI: {dashboardData.roiPercentage}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Droplets className="h-4 w-4 text-green-600" />
                    <span className="text-green-700">Water Saved: {dashboardData.waterSaved}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Preview */}
        <div className={`relative ${!isSubscribed ? 'filter blur-sm pointer-events-none' : ''}`}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Project Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-[#135bec]" />
                  RWH Project Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Assessment Name</label>
                  <p className="font-semibold text-gray-900">{dashboardData.projectName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Location</label>
                  <p className="font-semibold text-gray-900 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {dashboardData.location}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Recommended System</label>
                  <p className="font-semibold text-gray-900">{dashboardData.systemName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Assessment Date</label>
                  <p className="font-semibold text-gray-900 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Financial Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Financial Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{dashboardData.annualSavings}</p>
                    <p className="text-sm text-gray-600">Annual Savings</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{dashboardData.paybackPeriod}</p>
                    <p className="text-sm text-gray-600">Payback Period</p>
                  </div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">{dashboardData.roiPercentage}</p>
                  <p className="text-sm text-gray-600">Return on Investment</p>
                </div>
              </CardContent>
            </Card>

            {/* Environmental Impact */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Environmental Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{dashboardData.waterSaved}</p>
                  <p className="text-sm text-gray-600">Water Saved Monthly</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{dashboardData.carbonFootprint}</p>
                  <p className="text-sm text-gray-600">CO₂ Reduction/Year</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">85%</p>
                  <p className="text-sm text-gray-600">Water Independence</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex justify-center gap-4">
            <Button
              onClick={generatePDFReport}
              disabled={!isSubscribed}
              className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download PDF Report
            </Button>
          </div>
        </div>

        {/* Upgrade Overlay for Non-Subscribers */}
        {!isSubscribed && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Card className="max-w-md mx-auto text-center">
              <CardContent className="p-8">
                <Crown className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Feature</h3>
                <p className="text-gray-600 mb-6">
                  Upgrade to access your personalized dashboard and download detailed PDF reports.
                </p>
                <Button
                  onClick={() => setShowPremiumModal(true)}
                  className="bg-[#135bec] hover:bg-[#104ab8] text-white w-full"
                >
                  Upgrade Now
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6 py-2"
          >
            Back to System Selection
          </Button>
          <Button
            onClick={onComplete}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2"
          >
            Complete Assessment
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PremiumFeatures;

