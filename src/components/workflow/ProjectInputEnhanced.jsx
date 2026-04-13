import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Home, Users, Ruler, Info, CheckCircle, AlertCircle } from 'lucide-react';
import Header from '@/components/shared/Header';

const ProjectInputEnhanced = ({ onNext, onBack }) => {
  const [showLocationModal, setShowLocationModal] = useState(true);
  const [formData, setFormData] = useState({
    projectName: '',
    location: '',
    roofArea: '',
    roofType: '',
    residents: '',
    openSpace: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (field, value) => {
    const newErrors = { ...errors };
    
    switch (field) {
      case 'projectName':
        if (!value.trim()) {
          newErrors[field] = 'Project name is required';
        } else if (value.length < 3) {
          newErrors[field] = 'Project name must be at least 3 characters';
        } else {
          delete newErrors[field];
        }
        break;
      case 'location':
        if (!value.trim()) {
          newErrors[field] = 'Location is required';
        } else {
          delete newErrors[field];
        }
        break;
      case 'roofArea':
        if (!value) {
          newErrors[field] = 'Roof area is required';
        } else if (isNaN(value) || parseFloat(value) <= 0) {
          newErrors[field] = 'Please enter a valid roof area';
        } else if (parseFloat(value) < 100) {
          newErrors[field] = 'Minimum roof area should be 100 sq ft';
        } else {
          delete newErrors[field];
        }
        break;
      case 'roofType':
        if (!value) {
          newErrors[field] = 'Please select a roof type';
        } else {
          delete newErrors[field];
        }
        break;
      case 'residents':
        if (!value) {
          newErrors[field] = 'Number of residents is required';
        } else if (isNaN(value) || parseInt(value) <= 0) {
          newErrors[field] = 'Please enter a valid number of residents';
        } else {
          delete newErrors[field];
        }
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return !newErrors[field];
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleUseCurrentLocation = () => {
    setFormData(prev => ({ ...prev, location: 'Current Location (GPS)' }));
    setShowLocationModal(false);
  };

  const handleEnterManually = () => {
    setShowLocationModal(false);
  };

  const handleSubmit = () => {
    // Validate all fields
    const allFields = ['projectName', 'location', 'roofArea', 'roofType', 'residents'];
    let isValid = true;
    
    allFields.forEach(field => {
      setTouched(prev => ({ ...prev, [field]: true }));
      if (!validateField(field, formData[field])) {
        isValid = false;
      }
    });

    if (isValid) {
      onNext(formData);
    }
  };

  const getFieldIcon = (field) => {
    const icons = {
      projectName: Home,
      location: MapPin,
      roofArea: Ruler,
      residents: Users
    };
    return icons[field] || Info;
  };

  const isFieldValid = (field) => touched[field] && !errors[field];
  const isFieldInvalid = (field) => touched[field] && errors[field];

  return (
    <TooltipProvider>
      <div className="relative min-h-screen pt-24 bg-gradient-to-br from-blue-50 via-white to-green-50" style={{fontFamily: 'Inter, "Noto Sans", sans-serif'}}>
        
        {/* Enhanced Location Modal */}
        <AnimatePresence>
          {showLocationModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative mx-4 w-full max-w-md transform rounded-2xl bg-white p-8 shadow-2xl"
              >
                <div className="text-center">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-green-100"
                  >
                    <MapPin className="h-8 w-8 text-blue-600" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Step 1: Enter Your Location</h3>
                  <p className="text-gray-600 mb-6">
                    To get the most accurate rainwater harvesting assessment, we need your project's location. This helps us factor in local rainfall data.
                  </p>
                  
                  <div className="space-y-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleUseCurrentLocation}
                      className="w-full flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-4 text-white font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      <MapPin className="h-5 w-5" />
                      Use My Current Location
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleEnterManually}
                      className="w-full flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 px-4 py-4 text-gray-700 font-medium hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                    >
                      <Home className="h-5 w-5" />
                      Enter Manually
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

  <Header currentStep="assessment" />

          {/* Enhanced Form Content */}
          <main className="flex-1 py-8">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white/80 backdrop-blur-sm p-8 shadow-xl border border-gray-200"
              >
                <div className="space-y-8">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Information</h2>
                    <p className="text-gray-600">Provide basic details about your rainwater harvesting project</p>
                  </div>

                  <form className="space-y-6">
                    {/* Project Name Field */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-gray-500" />
                        <Label htmlFor="project-name" className="text-sm font-semibold text-gray-700">
                          Project Name *
                        </Label>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Give your project a memorable name for easy identification</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="relative">
                        <Input
                          id="project-name"
                          value={formData.projectName}
                          onChange={(e) => handleInputChange('projectName', e.target.value)}
                          onBlur={() => handleBlur('projectName')}
                          placeholder="e.g., My Home RWH System"
                          className={`pl-4 pr-10 py-3 rounded-xl border-2 transition-all duration-200 ${
                            isFieldValid('projectName') 
                              ? 'border-green-300 bg-green-50/50' 
                              : isFieldInvalid('projectName')
                              ? 'border-red-300 bg-red-50/50'
                              : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                          }`}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {isFieldValid('projectName') && (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          )}
                          {isFieldInvalid('projectName') && (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                      </div>
                      <AnimatePresence>
                        {errors.projectName && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-sm text-red-600 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" />
                            {errors.projectName}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Location Field */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <Label htmlFor="location" className="text-sm font-semibold text-gray-700">
                          Location *
                        </Label>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Your project location helps us analyze local rainfall patterns</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="relative">
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          onBlur={() => handleBlur('location')}
                          placeholder="Enter address or use location services"
                          className={`pl-4 pr-10 py-3 rounded-xl border-2 transition-all duration-200 ${
                            isFieldValid('location') 
                              ? 'border-green-300 bg-green-50/50' 
                              : isFieldInvalid('location')
                              ? 'border-red-300 bg-red-50/50'
                              : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                          }`}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {isFieldValid('location') && (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          )}
                          {isFieldInvalid('location') && (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                      </div>
                      <AnimatePresence>
                        {errors.location && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-sm text-red-600 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" />
                            {errors.location}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      {/* Roof Area Field */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Ruler className="h-4 w-4 text-gray-500" />
                          <Label htmlFor="roof-area" className="text-sm font-semibold text-gray-700">
                            Roof Area (sq ft) *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>The total area of your rooftop that can collect rainwater</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="relative">
                          <Input
                            id="roof-area"
                            type="number"
                            value={formData.roofArea}
                            onChange={(e) => handleInputChange('roofArea', e.target.value)}
                            onBlur={() => handleBlur('roofArea')}
                            placeholder="e.g., 1500"
                            className={`pl-4 pr-10 py-3 rounded-xl border-2 transition-all duration-200 ${
                              isFieldValid('roofArea') 
                                ? 'border-green-300 bg-green-50/50' 
                                : isFieldInvalid('roofArea')
                                ? 'border-red-300 bg-red-50/50'
                                : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                            }`}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {isFieldValid('roofArea') && (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            )}
                            {isFieldInvalid('roofArea') && (
                              <AlertCircle className="h-5 w-5 text-red-500" />
                            )}
                          </div>
                        </div>
                        <AnimatePresence>
                          {errors.roofArea && (
                            <motion.p 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="text-sm text-red-600 flex items-center gap-1"
                            >
                              <AlertCircle className="h-4 w-4" />
                              {errors.roofArea}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Number of Residents */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-500" />
                          <Label htmlFor="residents" className="text-sm font-semibold text-gray-700">
                            Number of Residents *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Total number of people living in the property</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="relative">
                          <Input
                            id="residents"
                            type="number"
                            value={formData.residents}
                            onChange={(e) => handleInputChange('residents', e.target.value)}
                            onBlur={() => handleBlur('residents')}
                            placeholder="e.g., 4"
                            className={`pl-4 pr-10 py-3 rounded-xl border-2 transition-all duration-200 ${
                              isFieldValid('residents') 
                                ? 'border-green-300 bg-green-50/50' 
                                : isFieldInvalid('residents')
                                ? 'border-red-300 bg-red-50/50'
                                : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                            }`}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {isFieldValid('residents') && (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            )}
                            {isFieldInvalid('residents') && (
                              <AlertCircle className="h-5 w-5 text-red-500" />
                            )}
                          </div>
                        </div>
                        <AnimatePresence>
                          {errors.residents && (
                            <motion.p 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="text-sm text-red-600 flex items-center gap-1"
                            >
                              <AlertCircle className="h-4 w-4" />
                              {errors.residents}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Roof Type Select */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-gray-500" />
                        <Label htmlFor="roof-type" className="text-sm font-semibold text-gray-700">
                          Roof Type *
                        </Label>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The material and structure of your roof affects water collection efficiency</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Select value={formData.roofType} onValueChange={(value) => handleInputChange('roofType', value)}>
                        <SelectTrigger className={`py-3 rounded-xl border-2 transition-all duration-200 ${
                          isFieldValid('roofType') 
                            ? 'border-green-300 bg-green-50/50' 
                            : isFieldInvalid('roofType')
                            ? 'border-red-300 bg-red-50/50'
                            : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                        }`}>
                          <SelectValue placeholder="Select roof type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="concrete">Concrete/RCC</SelectItem>
                          <SelectItem value="tile">Clay Tile</SelectItem>
                          <SelectItem value="metal">Metal Sheet</SelectItem>
                          <SelectItem value="asbestos">Asbestos Sheet</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <AnimatePresence>
                        {errors.roofType && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-sm text-red-600 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" />
                            {errors.roofType}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-between pt-8">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          type="button"
                          onClick={onBack}
                          variant="outline"
                          className="px-8 py-3 rounded-xl border-2 border-gray-300 bg-white/70 backdrop-blur-sm text-gray-700 font-medium hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
                        >
                          Back
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          type="button"
                          onClick={handleSubmit}
                          className="group relative px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-green-600 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                          <span className="relative">Calculate Potential</span>
                        </Button>
                      </motion.div>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </main>
    </div>
    </TooltipProvider>
  );
};

export default ProjectInputEnhanced;

