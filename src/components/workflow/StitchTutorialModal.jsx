import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight, MapPin, Home, Droplets, Settings, Wrench, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StitchTutorialModal = ({ isOpen, onClose, onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const tutorialSlides = [
    {
      title: "Step 1: Site Assessment",
      description: "Enter your project location and we'll analyze local rainfall patterns, climate data, and regulatory requirements for your area.",
      image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: MapPin
    },
    {
      title: "Step 2: Roof Analysis",
      description: "Upload photos of your rooftop and our AI will calculate the exact area, identify the best collection points, and assess structural suitability.",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: Home
    },
    {
      title: "Step 3: Water Assessment",
      description: "We calculate your harvestable water potential based on roof area, local rainfall, and your household's water consumption patterns.",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: Droplets
    },
    {
      title: "Step 4: System Design",
      description: "Get personalized recommendations for the best rainwater harvesting system based on your budget, space, and water quality requirements.",
      image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: Settings
    },
    {
      title: "Step 5: Implementation Plan",
      description: "Receive a detailed implementation plan with timeline, cost breakdown, contractor recommendations, and maintenance guidelines.",
      image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: Wrench
    },
    {
      title: "Premium Features",
      description: "Unlock advanced features including detailed financial analysis, 3D system visualization, and ongoing monitoring dashboard.",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      icon: Star
    }
  ];

  const nextSlide = () => {
    if (currentSlide < tutorialSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleComplete = () => {
    onComplete(false); // User completed tutorial
  };

  const handleSkip = () => {
    onComplete(true); // User skipped tutorial
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-teal-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">RWH Journey Guide</h2>
            <p className="text-gray-600">Your guide to effective rainwater harvesting</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              {currentSlide + 1} of {tutorialSlides.length}
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-gray-200">
          <motion.div
            className="h-full bg-gradient-to-r from-[#135bec] to-[#4ade80]"
            initial={{ width: 0 }}
            animate={{ width: `${((currentSlide + 1) / tutorialSlides.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
            >
              {/* Left Side - Content */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-[#135bec]/10 to-[#4ade80]/10 rounded-xl">
                    {React.createElement(tutorialSlides[currentSlide].icon, {
                      className: "w-6 h-6 text-[#135bec]"
                    })}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {tutorialSlides[currentSlide].title}
                  </h3>
                </div>

                <p className="text-lg text-gray-600 leading-relaxed">
                  {tutorialSlides[currentSlide].description}
                </p>
              </div>

              {/* Right Side - Visual */}
              <div className="flex items-center justify-center">
                <div 
                  className="w-full h-64 bg-center bg-no-repeat bg-cover rounded-lg shadow-md"
                  style={{ backgroundImage: `url(${tutorialSlides[currentSlide].image})` }}
                ></div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="text-gray-600 hover:text-gray-800"
          >
            Skip Tutorial
          </Button>

          <div className="flex items-center gap-2">
            {/* Slide Indicators with enhanced animations */}
            <div className="flex gap-2 mr-4">
              {tutorialSlides.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? 'bg-gradient-to-r from-[#135bec] to-[#4ade80] w-8 shadow-lg'
                      : index <= currentSlide
                      ? 'bg-[#135bec]/60 w-3 hover:w-4'
                      : 'bg-gray-300 w-2 hover:w-3 hover:bg-gray-400'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{
                    width: index === currentSlide ? 32 : index <= currentSlide ? 12 : 8
                  }}
                />
              ))}
            </div>

            {/* Enhanced Navigation Buttons */}
            <div className="flex gap-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="outline"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="px-4 py-2 rounded-xl border-2 border-gray-200 hover:border-[#135bec] hover:bg-[#135bec]/5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              </motion.div>

              {currentSlide === tutorialSlides.length - 1 ? (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={handleComplete}
                    className="group relative bg-gradient-to-r from-[#135bec] to-[#4ade80] hover:from-[#104ab8] hover:to-[#3cb86e] text-white px-8 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                    <span className="relative font-semibold">Start Assessment</span>
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={nextSlide}
                    className="group relative bg-gradient-to-r from-[#135bec] to-[#4ade80] hover:from-[#104ab8] hover:to-[#3cb86e] text-white px-4 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                    <ChevronRight className="h-5 w-5 relative transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StitchTutorialModal;

