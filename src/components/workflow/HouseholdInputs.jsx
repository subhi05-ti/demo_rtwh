import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, DollarSign, Home, Droplets, ArrowRight } from 'lucide-react';
import Header from '@/components/shared/Header';

const HouseholdInputs = ({ onNext, onBack }) => {
  const [formData, setFormData] = useState({
    householdSize: '',
    currentWaterCost: '',
    waterUsage: '',
    budget: '',
    priority: 'cost-effective'
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.householdSize) newErrors.householdSize = 'Please enter household size';
    if (!formData.currentWaterCost) newErrors.currentWaterCost = 'Please enter current water cost';
    if (!formData.waterUsage) newErrors.waterUsage = 'Please select water usage pattern';
    if (!formData.budget) newErrors.budget = 'Please select budget range';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext(formData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="household-inputs" />

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Form */}
          <div className="space-y-6">
            {/* Household Size */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-[#135bec]" />
                  Household Size
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of people in your household
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={formData.householdSize}
                      onChange={(e) => handleInputChange('householdSize', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#135bec] focus:border-transparent ${
                        errors.householdSize ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., 4"
                    />
                    {errors.householdSize && (
                      <p className="text-red-500 text-sm mt-1">{errors.householdSize}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Water Costs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <DollarSign className="h-5 w-5 text-[#135bec]" />
                  Current Water Costs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monthly water bill or tanker cost (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.currentWaterCost}
                      onChange={(e) => handleInputChange('currentWaterCost', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#135bec] focus:border-transparent ${
                        errors.currentWaterCost ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., 2500"
                    />
                    {errors.currentWaterCost && (
                      <p className="text-red-500 text-sm mt-1">{errors.currentWaterCost}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Water Usage Pattern */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Droplets className="h-5 w-5 text-[#135bec]" />
                  Water Usage Pattern
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { value: 'low', label: 'Low Usage', desc: '< 150L per person/day' },
                    { value: 'moderate', label: 'Moderate Usage', desc: '150-250L per person/day' },
                    { value: 'high', label: 'High Usage', desc: '> 250L per person/day' }
                  ].map((option) => (
                    <label key={option.value} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="waterUsage"
                        value={option.value}
                        checked={formData.waterUsage === option.value}
                        onChange={(e) => handleInputChange('waterUsage', e.target.value)}
                        className="mr-3 text-[#135bec]"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{option.label}</div>
                        <div className="text-sm text-gray-600">{option.desc}</div>
                      </div>
                    </label>
                  ))}
                  {errors.waterUsage && (
                    <p className="text-red-500 text-sm">{errors.waterUsage}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Budget & Preferences */}
          <div className="space-y-6">
            {/* Budget Range */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Budget Range</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { value: 'budget', label: 'Budget-Friendly', desc: '₹50,000 - ₹1,50,000', color: 'bg-green-100 text-green-800' },
                    { value: 'standard', label: 'Standard', desc: '₹1,50,000 - ₹3,00,000', color: 'bg-blue-100 text-blue-800' },
                    { value: 'premium', label: 'Premium', desc: '₹3,00,000 - ₹5,00,000+', color: 'bg-purple-100 text-purple-800' }
                  ].map((option) => (
                    <label key={option.value} className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="budget"
                        value={option.value}
                        checked={formData.budget === option.value}
                        onChange={(e) => handleInputChange('budget', e.target.value)}
                        className="mr-3 text-[#135bec]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{option.label}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}>
                            {option.desc}
                          </span>
                        </div>
                      </div>
                    </label>
                  ))}
                  {errors.budget && (
                    <p className="text-red-500 text-sm">{errors.budget}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Priority */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Primary Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { value: 'cost-effective', label: 'Cost Effectiveness', desc: 'Maximize savings and ROI' },
                    { value: 'water-quality', label: 'Water Quality', desc: 'Best filtration and purity' },
                    { value: 'capacity', label: 'Storage Capacity', desc: 'Maximum water storage' },
                    { value: 'maintenance', label: 'Low Maintenance', desc: 'Minimal upkeep required' }
                  ].map((option) => (
                    <label key={option.value} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="priority"
                        value={option.value}
                        checked={formData.priority === option.value}
                        onChange={(e) => handleInputChange('priority', e.target.value)}
                        className="mr-3 text-[#135bec]"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{option.label}</div>
                        <div className="text-sm text-gray-600">{option.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Summary Card */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Quick Summary</h3>
                <div className="space-y-1 text-sm text-blue-800">
                  <p>• Household: {formData.householdSize || '—'} people</p>
                  <p>• Current cost: ₹{formData.currentWaterCost || '—'}/month</p>
                  <p>• Usage: {formData.waterUsage || '—'}</p>
                  <p>• Budget: {formData.budget || '—'}</p>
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
            Back to Rooftop Analysis
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2 flex items-center gap-2"
          >
            Get System Recommendations
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HouseholdInputs;

