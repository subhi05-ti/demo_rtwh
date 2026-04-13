import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Star, Zap, Shield, Droplets, DollarSign, Clock, Award } from 'lucide-react';
import Header from '@/components/shared/Header';

/*
  SIH Participant Notes:
  - This screen demonstrates the decision logic and recommended hardware for the jury.
  - Pricing is intentionally anonymized to 'XXXX' for the presentation.
  - Recommendation logic is simplified (household size + budget + priority). Document this in the demo talk-track.
  - Production: replace these mock prices with real vendor quotes and integrate procurement API or Supabase table.
*/

const SystemRecommendations = ({ householdData, onNext, onBack }) => {
  const [selectedSystem, setSelectedSystem] = useState(null);

  const systems = [
    {
      id: 'basic',
      name: 'EcoSaver Basic',
      type: 'Basic System',
      price: 'XXXX',
      capacity: '5,000L',
      recommended: false,
      features: [
        'Basic filtration system',
        'Manual overflow management',
        'Standard storage tank',
        '2-year warranty',
        'Basic installation'
      ],
      pros: [
        'Most affordable option',
        'Simple maintenance',
        'Quick installation'
      ],
      cons: [
        'Limited storage capacity',
        'Basic filtration only',
        'Manual monitoring required'
      ],
      savings: '₹18,000/year',
      payback: '4.7 years',
      icon: Droplets,
      color: 'green'
    },
    {
      id: 'standard',
      name: 'AquaHarvest Pro',
      type: 'Standard System',
      price: 'XXXX',
      capacity: '15,000L',
      recommended: true,
      features: [
        'Advanced multi-stage filtration',
        'Automated overflow management',
        'Smart monitoring system',
        '5-year warranty',
        'Professional installation'
      ],
      pros: [
        'Optimal capacity for most homes',
        'Advanced filtration technology',
        'Smart monitoring features',
        'Excellent value for money'
      ],
      cons: [
        'Higher initial investment',
        'Requires electrical connection'
      ],
      savings: '₹32,000/year',
      payback: '7.0 years',
      icon: Star,
      color: 'blue'
    },
    {
      id: 'premium',
      name: 'HydroMax Elite',
      type: 'Premium System',
      price: 'XXXX',
      capacity: '25,000L',
      recommended: false,
      features: [
        'Ultra-advanced purification',
        'AI-powered management',
        'Mobile app integration',
        '10-year warranty',
        'Premium installation & maintenance'
      ],
      pros: [
        'Maximum storage capacity',
        'Cutting-edge technology',
        'Complete automation',
        'Premium support'
      ],
      cons: [
        'Highest cost',
        'Complex installation',
        'Requires technical expertise'
      ],
      savings: '₹45,000/year',
      payback: '10.0 years',
      icon: Award,
      color: 'purple'
    }
  ];

  const getRecommendationReason = () => {
    const household = parseInt(householdData?.householdSize) || 4;
    const budget = householdData?.budget || 'standard';
    const priority = householdData?.priority || 'cost-effective';

    if (budget === 'budget' || priority === 'cost-effective') {
      return "Based on your budget preference and cost-effectiveness priority, the AquaHarvest Pro offers the best balance of features, capacity, and value for money.";
    } else if (household > 6 || budget === 'premium') {
      return "For larger households or premium requirements, the HydroMax Elite provides maximum capacity and advanced features.";
    } else {
      return "The AquaHarvest Pro is recommended for most households, offering optimal capacity with advanced features at a reasonable price point.";
    }
  };

  const handleSystemSelect = (systemId) => {
    setSelectedSystem(systemId);
  };

  const handleContinue = () => {
    if (selectedSystem) {
      const selected = systems.find(s => s.id === selectedSystem);
      onNext({ selectedSystem: selected, householdData });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="system-recommendations" />

      <div className="max-w-7xl mx-auto px-6 py-20">
        {/* Recommendation Banner */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Step 4: Feasibility & Design</h2>
                <p className="text-gray-700 mb-4">Personalized rainwater harvesting structure suggestions based on your property analysis</p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span className="text-green-700">Verified Systems</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="text-blue-700">Professional Installation</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {systems.map((system) => {
            const IconComponent = system.icon;
            const isSelected = selectedSystem === system.id;
            const isRecommended = system.recommended;

            return (
              <Card 
                key={system.id}
                className={`relative cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  isSelected 
                    ? 'ring-2 ring-[#135bec] shadow-lg' 
                    : isRecommended 
                    ? 'ring-2 ring-yellow-400 shadow-md' 
                    : 'hover:shadow-md'
                }`}
                onClick={() => handleSystemSelect(system.id)}
              >
                {isRecommended && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      RECOMMENDED
                    </div>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto p-3 rounded-full mb-3 ${
                    system.color === 'green' ? 'bg-green-100' :
                    system.color === 'blue' ? 'bg-blue-100' :
                    'bg-purple-100'
                  }`}>
                    <IconComponent className={`h-8 w-8 ${
                      system.color === 'green' ? 'text-green-600' :
                      system.color === 'blue' ? 'text-blue-600' :
                      'text-purple-600'
                    }`} />
                  </div>
                  <CardTitle className="text-xl">{system.name}</CardTitle>
                  <p className="text-gray-600">{system.type}</p>
                  <div className="text-3xl font-bold text-gray-900 mt-2">{system.price}</div>
                  <p className="text-sm text-gray-600">Storage: {system.capacity}</p>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Key Features */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Key Features</h4>
                    <ul className="space-y-1">
                      {system.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Financial Info */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-xs text-gray-600">Annual Savings</span>
                      </div>
                      <div className="font-bold text-green-600">{system.savings}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="text-xs text-gray-600">Payback Period</span>
                      </div>
                      <div className="font-bold text-blue-600">{system.payback}</div>
                    </div>
                  </div>

                  {/* Selection Button */}
                  <Button
                    variant={isSelected ? "default" : "outline"}
                    className={`w-full mt-4 ${
                      isSelected 
                        ? 'bg-[#135bec] hover:bg-[#104ab8] text-white' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSystemSelect(system.id);
                    }}
                  >
                    {isSelected ? 'Selected' : 'Select This System'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detailed Comparison */}
        {selectedSystem && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Why {systems.find(s => s.id === selectedSystem)?.name}?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Advantages
                  </h4>
                  <ul className="space-y-2">
                    {systems.find(s => s.id === selectedSystem)?.pros.map((pro, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-orange-700 mb-3">Considerations</h4>
                  <ul className="space-y-2">
                    {systems.find(s => s.id === selectedSystem)?.cons.map((con, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recharge structure examples (demo) */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Recommended Recharge Structure Sizes (demo)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">Example sizing guidance based on estimated annual harvestable volume.</p>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="py-2">Harvestable Volume (L/yr)</th>
                    <th className="py-2">Recommended Structure</th>
                    <th className="py-2">Example Dimensions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-2">&lt; 5,000</td>
                    <td className="py-2">Recharge Pit</td>
                    <td className="py-2">1m × 1m × 1m</td>
                  </tr>
                  <tr>
                    <td className="py-2">5,000 – 20,000</td>
                    <td className="py-2">Recharge Trench</td>
                    <td className="py-2">5m × 0.5m × 0.5m</td>
                  </tr>
                  <tr>
                    <td className="py-2">&gt; 20,000</td>
                    <td className="py-2">Recharge Shaft</td>
                    <td className="py-2">2m diameter × 3m deep</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-3">Note: Sizing is illustrative. Consult local engineers and geologists for final design.</p>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6 py-2"
          >
            Back to Rooftop Analysis
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!selectedSystem}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed to Cost Estimation
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SystemRecommendations;

