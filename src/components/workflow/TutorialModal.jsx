import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { X, ChevronLeft, ChevronRight, MapPin, Upload, Droplets, Target, FileText, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MapPinImg from '@/assets/images/tutorial/map-pin.svg';
import CameraImg from '@/assets/images/tutorial/camera.svg';
import DropletImg from '@/assets/images/tutorial/droplet.svg';
import TargetImg from '@/assets/images/tutorial/target.svg';
import ReportImg from '@/assets/images/tutorial/report.svg';
import StarImg from '@/assets/images/tutorial/star.svg';

const TutorialModal = ({ isOpen, onClose, onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const tutorialSlides = [
  { icon: MapPin, title: 'Step 1: Location Setup', description: "Enter your project location and we'll analyze local rainfall patterns, climate data, and regulatory requirements for your area.", image: MapPinImg, tips: ['Use precise address for better accuracy', 'We support locations across India', 'Climate data includes 10-year averages'] },
  { icon: Upload, title: 'Step 2: Roof Analysis', description: 'Upload photos of your rooftop and our AI will calculate the exact area, identify the best collection points, and assess structural suitability.', image: CameraImg, tips: ['Take photos from multiple angles', 'Ensure good lighting', 'Include the entire roof area'] },
  { icon: Droplets, title: 'Step 3: Water Assessment', description: "We calculate your harvestable water potential based on roof area, local rainfall, and your household's water consumption patterns.", image: DropletImg, tips: ['Annual potential calculated', 'Seasonal variations considered', 'Demand vs supply analysis'] },
  { icon: Target, title: 'Step 4: System Design', description: 'Get personalized recommendations for the best rainwater harvesting system based on your budget, space, and water quality requirements.', image: TargetImg, tips: ['Multiple system options', 'Cost-benefit analysis', 'Compliance verification'] },
  { icon: FileText, title: 'Step 5: Implementation Plan', description: 'Receive a detailed implementation plan with timeline, cost breakdown, contractor recommendations, and maintenance guidelines.', image: ReportImg, tips: ['Professional PDF report', 'Step-by-step installation guide', 'Maintenance schedule included'] },
  { icon: Star, title: 'Prototype Extras', description: 'This prototype demonstrates advanced features like financial summaries and visualizations. These capabilities are examples and not connected to production services.', image: StarImg, tips: ['Demonstration-only features', 'Mock financial summaries', 'Contact the team for collaboration'] }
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
    onComplete(false);
  };

  const handleSkip = () => {
    onComplete(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-teal-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Quick Tutorial</h2>
            <p className="text-gray-600">Learn how to use the RWH Assessment Tool</p>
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
            className="h-full bg-gradient-to-r from-blue-500 to-teal-500"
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
                  <div className="p-3 bg-gradient-to-br from-blue-100 to-teal-100 rounded-xl">
                    {React.createElement(tutorialSlides[currentSlide].icon, { className: "h-6 w-6 text-blue-600" })}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {tutorialSlides[currentSlide].title}
                  </h3>
                </div>

                <p className="text-lg text-gray-600 leading-relaxed">
                  {tutorialSlides[currentSlide].description}
                </p>

                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Key Features:</h4>
                  <ul className="space-y-2">
                    {tutorialSlides[currentSlide].tips.map((tip, index) => (
                      <li key={index} className="flex items-center gap-2 text-gray-600">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Side - Visual */}
              <div className="flex items-center justify-center">
                <Card className="w-full max-w-sm bg-gradient-to-br from-blue-50 to-teal-50 border-0">
                  <CardContent className="p-8 text-center">
                    <div className="text-6xl mb-4">
                      {tutorialSlides[currentSlide].image}
                    </div>
                    <div className="text-sm text-gray-600">
                      {tutorialSlides[currentSlide].title}
                    </div>
                  </CardContent>
                </Card>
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
            {/* Slide Indicators */}
            <div className="flex gap-2 mr-4">
              {tutorialSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentSlide
                      ? 'bg-blue-500 w-6'
                      : index <= currentSlide
                      ? 'bg-blue-300'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className="px-3"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {currentSlide === tutorialSlides.length - 1 ? (
                <Button
                  onClick={handleComplete}
                  className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-6"
                >
                  Start Assessment
                </Button>
              ) : (
                <Button
                  onClick={nextSlide}
                  className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-3"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TutorialModal;

