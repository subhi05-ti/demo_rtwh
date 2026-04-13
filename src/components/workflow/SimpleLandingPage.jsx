import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Droplets, Zap, Shield, TrendingUp, ArrowRight, Play } from 'lucide-react';

const SimpleLandingPage = ({ onStartAnalysis }) => {
  const [showTutorial, setShowTutorial] = useState(false);

  const features = [
    {
      icon: Droplets,
      title: "Smart Water Analysis",
      description: "AI-powered assessment of your rainwater harvesting potential"
    },
    {
      icon: Zap,
      title: "Instant Recommendations",
      description: "Get personalized system recommendations in minutes"
    },
    {
      icon: Shield,
      title: "Compliance Check",
      description: "Ensure your system meets local regulations and standards"
    },
    {
      icon: TrendingUp,
      title: "ROI Calculator",
      description: "Calculate your investment returns and savings potential"
    }
  ];

  const handleStartAnalysis = () => {
    if (showTutorial) {
      // Show tutorial first
      alert('Tutorial would be shown here. For now, proceeding directly to analysis.');
    }
    onStartAnalysis();
  };

  const handleTutorialToggle = () => {
    setShowTutorial(!showTutorial);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      <div className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          {/* Logo/Brand */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl">
                <Droplets className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                RTRWH & AR Assessment
              </h1>
            </div>
            <p className="text-gray-600 text-lg">Smart India Hackathon 2024</p>
          </div>

          {/* Main Headline */}
          <div className="mb-8">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Transform Your Roof Into a
              <span className="block bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent">
                Water Harvesting System
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Get AI-powered analysis, personalized recommendations, and complete implementation 
              guidance for your rainwater harvesting project in just 5 simple steps.
            </p>
          </div>

          {/* Tutorial Toggle */}
          <div className="mb-6">
            <label className="flex items-center justify-center gap-2 text-gray-700">
              <input
                type="checkbox"
                checked={showTutorial}
                onChange={handleTutorialToggle}
                className="rounded"
              />
              Show tutorial before starting
            </label>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button
              onClick={handleStartAnalysis}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Let's Start Analyzing
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="h-full bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <div className="mb-4 inline-flex p-3 bg-gradient-to-br from-blue-100 to-teal-100 rounded-xl">
                      <IconComponent className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white/50 backdrop-blur-sm py-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">5 Steps</div>
              <div className="text-gray-600">Complete Assessment</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-teal-600 mb-2">AI-Powered</div>
              <div className="text-gray-600">Smart Recommendations</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-cyan-600 mb-2">15 Min</div>
              <div className="text-gray-600">Average Completion Time</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleLandingPage;

