import React, { useState, Suspense, lazy } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Droplets, Zap, Shield, TrendingUp, ArrowRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';
const TutorialModal = lazy(() => import('./TutorialModal'));

const LandingPage = ({ onStartAnalysis }) => {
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
    setShowTutorial(true);
  };

  const handleTutorialComplete = (skipTutorial = false) => {
    setShowTutorial(false);
    onStartAnalysis();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-32 w-24 h-24 bg-cyan-400 rounded-full blur-2xl"></div>
          <div className="absolute bottom-32 left-1/3 w-40 h-40 bg-teal-400 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="text-center">
            {/* Logo/Brand */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl">
                  <Droplets className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                  RWHCONNECT
                </h1>
              </div>
              <p className="text-gray-600 text-lg">Smart Rainwater Harvesting Assessment Platform</p>
            </motion.div>

            {/* Main Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Transform Every Rooftop Into a
                <span className="block bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent">
                  Water Source
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                A smart web application that performs on-the-spot rooftop assessment for rainwater harvesting. 
                Get feasibility checks, structure recommendations, cost analysis, and compliance-ready reports in 6 simple steps.
              </p>
              <div className="mt-8 max-w-3xl mx-auto text-left bg-white/60 p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-2">The Problem</h3>
                <p className="text-gray-700 mb-3">Every monsoon, millions of liters of rainwater go to waste, not due to negligence, but due to lack of awareness and the absence of a simple tool that tells people how to make the most of it.</p>

                <h3 className="text-lg font-semibold mb-2">Our Solution - RWHCONNECT</h3>
                <p className="text-gray-700 mb-3">A digital ecosystem that transforms every rooftop into a water source — solving the awareness gap, the cost clarity gap, and the compliance gap all at once.</p>

                <h3 className="text-lg font-semibold mb-2">How It Works</h3>
                <ul className="list-disc pl-5 text-gray-700 mb-3">
                  <li><strong>Feasibility Check:</strong> Based on location and roof details</li>
                  <li><strong>Structure Recommendation:</strong> Tank, pit, or recharge well with accurate dimensions</li>
                  <li><strong>Cost Analysis:</strong> Setup cost and payback period calculations</li>
                  <li><strong>Compliance Reports:</strong> Government mandate-ready documentation</li>
                </ul>

                <h3 className="text-lg font-semibold mb-2">Innovation at Three Levels</h3>
                <ul className="list-disc pl-5 text-gray-700">
                  <li><strong>User Engagement:</strong> Real-time data, alerts, and educational content</li>
                  <li><strong>Data-driven Optimization:</strong> Actionable insights on water savings</li>
                  <li><strong>Community Building:</strong> Network of users, experts, and service providers</li>
                </ul>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            >
              <Button
                onClick={handleStartAnalysis}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Start Your Assessment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowTutorial(true)}
                className="border-2 border-gray-300 hover:border-blue-400 px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Tutorial
              </Button>
            </motion.div>

            {/* Features Grid */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="h-full bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-6 text-center">
                      <div className="mb-4 inline-flex p-3 bg-gradient-to-br from-blue-100 to-teal-100 rounded-xl group-hover:from-blue-200 group-hover:to-teal-200 transition-all duration-300">
                        <feature.icon className="h-6 w-6 text-blue-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
        className="bg-white/50 backdrop-blur-sm py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">6 Steps</div>
              <div className="text-gray-600">Complete Journey</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-teal-600 mb-2">AI-Powered</div>
              <div className="text-gray-600">Smart Analysis</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-cyan-600 mb-2">10 Min</div>
              <div className="text-gray-600">Quick Assessment</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tutorial Modal */}
      <Suspense fallback={null}>
        <TutorialModal
          isOpen={showTutorial}
          onClose={() => setShowTutorial(false)}
          onComplete={handleTutorialComplete}
        />
      </Suspense>
    </div>
  );
};

export default LandingPage;

