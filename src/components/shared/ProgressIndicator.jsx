import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';

const ProgressIndicator = ({ 
  steps, 
  currentStep, 
  variant = 'horizontal',
  showLabels = true,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: {
      circle: 'w-6 h-6',
      text: 'text-xs',
      gap: 'gap-2'
    },
    md: {
      circle: 'w-8 h-8',
      text: 'text-sm',
      gap: 'gap-3'
    },
    lg: {
      circle: 'w-10 h-10',
      text: 'text-base',
      gap: 'gap-4'
    }
  };

  const getStepStatus = (stepIndex) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepStyles = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white border-green-500';
      case 'current':
        return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-500 ring-4 ring-blue-200';
      case 'upcoming':
        return 'bg-gray-100 text-gray-400 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-400 border-gray-300';
    }
  };

  if (variant === 'vertical') {
    return (
      <div className="flex flex-col space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          return (
            <div key={index} className="flex items-center gap-4">
              <motion.div
                className={`${sizeClasses[size].circle} rounded-full border-2 flex items-center justify-center ${getStepStyles(status)} transition-all duration-300`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                {status === 'completed' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <span className="font-semibold">{index + 1}</span>
                )}
              </motion.div>
              {showLabels && (
                <div className="flex-1">
                  <motion.h4 
                    className={`font-medium ${status === 'current' ? 'text-blue-900' : status === 'completed' ? 'text-green-900' : 'text-gray-500'}`}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.1 }}
                  >
                    {step.title}
                  </motion.h4>
                  {step.description && (
                    <motion.p 
                      className={`${sizeClasses[size].text} ${status === 'current' ? 'text-blue-700' : status === 'completed' ? 'text-green-700' : 'text-gray-400'}`}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 + 0.2 }}
                    >
                      {step.description}
                    </motion.p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal variant (default)
  return (
    <div className="flex items-center justify-between w-full">
      {steps.map((step, index) => {
        const status = getStepStatus(index);
        const isLast = index === steps.length - 1;
        
        return (
          <div key={index} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <motion.div
                className={`${sizeClasses[size].circle} rounded-full border-2 flex items-center justify-center ${getStepStyles(status)} transition-all duration-300`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                {status === 'completed' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <span className="font-semibold">{index + 1}</span>
                )}
              </motion.div>
              {showLabels && (
                <motion.div 
                  className="mt-2 text-center"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 + 0.1 }}
                >
                  <p className={`${sizeClasses[size].text} font-medium ${status === 'current' ? 'text-blue-900' : status === 'completed' ? 'text-green-900' : 'text-gray-500'}`}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className={`${sizeClasses[size].text} ${status === 'current' ? 'text-blue-700' : status === 'completed' ? 'text-green-700' : 'text-gray-400'}`}>
                      {step.description}
                    </p>
                  )}
                </motion.div>
              )}
            </div>
            
            {!isLast && (
              <motion.div 
                className="flex-1 mx-4"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: index * 0.1 + 0.2 }}
              >
                <div className={`h-0.5 w-full transition-all duration-500 ${
                  status === 'completed' 
                    ? 'bg-gradient-to-r from-green-500 to-green-600' 
                    : 'bg-gray-300'
                }`} />
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ProgressIndicator;

