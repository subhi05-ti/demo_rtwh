import React from 'react';
import { MaterialSymbol } from 'material-symbols-react';

const WelcomeScreen = ({ onStartAssessment }) => {
  return (
    <div className="relative flex size-full min-h-screen flex-col bg-white group/design-root overflow-x-hidden" style={{fontFamily: 'Inter, "Noto Sans", sans-serif'}}>
      <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 w-[26rem] h-[26rem] bg-[#135bec]/15 rounded-full animate-ripple-1"></div>
      <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 w-80 h-80 bg-[#4ade80]/15 rounded-full animate-breeze-1"></div>
      <div className="absolute bottom-0 left-0 -translate-x-1/3 translate-y-1/4 w-[22rem] h-[22rem] bg-[#4ade80]/20 rounded-full animate-breeze-2"></div>
      <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-[32rem] h-[32rem] bg-[#135bec]/15 rounded-full animate-ripple-2"></div>
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#135bec]/10 rounded-full animate-ripple-3"></div>
      
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center items-center p-4 sm:p-6 md:p-8 z-10">
          <div className="layout-content-container flex flex-col w-full max-w-lg bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden">
            <div 
              className="w-full h-64 bg-center bg-no-repeat bg-cover" 
              style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCneGT5IlbR1iDHnSzpdHFVDN5M8IuKzbOiJkm9erPJinqzj-366JLQPtp5VVtfl2lX92BSCHZXBsCYiRsfDai8so0u22ZxIcXI59XtgCYn8TRS1oM-LV3M4KI-4wOSsZKctBVSS85TB-vThADvBCArjnxYb_b5Grp8K6Z9KZhiSuyisCaFbns5ZnaQhbLHlWcQaajOUZN6d3xYTaWrZ9EQq1xCwzjDMLaQyFSaP_rK7XTesAOiViYWloFy4ERoSvcr9CjW0t5CZ1s")'}}
            ></div>
            
            <div className="p-6 sm:p-8 text-center">
              <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Welcome to AquaHarvest</h2>
              <p className="text-gray-600 mt-4">
                Assess your property's rainwater harvesting potential with ease. Our app guides you through a simple process to determine the best system for your needs.
              </p>
              
              <div className="mt-8">
                <button 
                  onClick={onStartAssessment}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#135bec] hover:bg-[#104ab8] transition-colors duration-300 h-14 px-6 text-white text-lg font-bold shadow-lg shadow-[#135bec]/40"
                >
                  <MaterialSymbol 
                    symbol="water_drop" 
                    fill
                    size={24}
                    className="text-white"
                  />
                  <span className="truncate">Start New Assessment</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes ripple-1 {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.3); opacity: 0.15; }
        }
        @keyframes ripple-2 {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.4); opacity: 0.08; }
        }
        @keyframes ripple-3 {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.35); opacity: 0.12; }
        }
        @keyframes breeze-1 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.2; }
          50% { transform: translate(15px, -15px) scale(1.15); opacity: 0.08; }
        }
        @keyframes breeze-2 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.25; }
          50% { transform: translate(-20px, 10px) scale(1.2); opacity: 0.1; }
        }
        .animate-ripple-1 {
          animation: ripple-1 9s infinite ease-in-out;
        }
        .animate-ripple-2 {
          animation: ripple-2 11s infinite ease-in-out;
        }
        .animate-ripple-3 {
          animation: ripple-3 8s infinite ease-in-out;
        }
        .animate-breeze-1 {
          animation: breeze-1 14s infinite ease-in-out;
        }
        .animate-breeze-2 {
          animation: breeze-2 12s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default WelcomeScreen;