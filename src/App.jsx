import React, { useState, Suspense, lazy } from 'react';
import './App.css';
import WelcomeScreen from './components/workflow/WelcomeScreen';
import ProjectInput from './components/workflow/ProjectInputPremium';

// Lazy-load heavy workflow components to improve initial load
const StitchTutorialModal = lazy(() => import('./components/workflow/StitchTutorialModal'));
const LocationAnalysis = lazy(() => import('./components/workflow/LocationAnalysis'));
const RooftopUpload = lazy(() => import('./components/workflow/RooftopUploadAuto'));
const SystemRecommendations = lazy(() => import('./components/workflow/SystemRecommendations'));
const CostEstimation = lazy(() => import('./components/workflow/CostEstimation'));
const ExpertConnection = lazy(() => import('./components/workflow/ExpertConnection'));

function App() {
  const [currentStep, setCurrentStep] = useState("landing");
  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [workflowData, setWorkflowData] = useState({});

  const handleStartAssessment = () => {
    setShowTutorialModal(true);
  };

  const handleProjectInputNext = (data) => {
    setWorkflowData(prev => ({ ...prev, ...data }));
    setCurrentStep('location-analysis');
  };

  const handleTutorialComplete = () => {
    console.log('Tutorial completed, navigating to project-input'); // Debug log
    setShowTutorialModal(false);
    setCurrentStep('project-input');
    setWorkflowData({});
  };

  const handlePremiumFeaturesComplete = () => {
    setCurrentStep("landing");
  };

  const handleBackToHome = () => {
    setCurrentStep("landing");
  };

  const handleLocationAnalysisNext = (data) => {
    setWorkflowData(prev => ({ ...prev, locationAnalysis: data }));
    setCurrentStep('roof-analysis');
  };

  const handleRoofUploadNext = (data) => {
    setWorkflowData(prev => ({ ...prev, roofAnalysis: data }));
    setCurrentStep("system-recommendations");
  };

  const handleSystemRecommendationsNext = (data) => {
    setWorkflowData(prev => ({ ...prev, systemRecommendations: data }));
    setCurrentStep("cost-estimation");
  };

  const handleCostEstimationNext = (data) => {
    setWorkflowData(prev => ({ ...prev, costEstimation: data }));
    setCurrentStep("expert-connection");
  };

  const handleExpertConnectionComplete = (data) => {
    setWorkflowData(prev => ({ ...prev, expertConnection: data }));
    setCurrentStep("landing");
  };

  const handleBackToRoofAnalysis = () => {
    setCurrentStep("roof-analysis");
  };

  const handleBackToLocationAnalysis = () => {
    setCurrentStep("location-analysis");
  };

  const handleBackToProjectInput = () => {
    setCurrentStep("project-input");
  };

  const handleBackToSystemRecommendations = () => {
    setCurrentStep("system-recommendations");
  };

  const handleBackToCostEstimation = () => {
    setCurrentStep("cost-estimation");
  };

  const renderCurrentStep = () => {
    console.log('Current step:', currentStep); // Debug log
    switch (currentStep) {
      case 'project-input':
        return (
          <ProjectInput
            onNext={handleProjectInputNext}
            onBack={handleBackToHome}
          />
        );
      case 'location-analysis':
        return (
          <LocationAnalysis
            projectData={workflowData}
            onNext={handleLocationAnalysisNext}
            onBack={handleBackToProjectInput}
          />
        );
      case 'roof-analysis':
        return (
          <RooftopUpload
            onNext={handleRoofUploadNext}
            onBack={handleBackToLocationAnalysis}
          />
        );
      case 'system-recommendations':
        return (
          <SystemRecommendations
            systemData={workflowData.roofAnalysis}
            onNext={handleSystemRecommendationsNext}
            onBack={handleBackToRoofAnalysis}
          />
        );
      case 'cost-estimation':
        return (
          <CostEstimation
            systemData={workflowData.systemRecommendations}
            onNext={handleCostEstimationNext}
            onBack={handleBackToSystemRecommendations}
          />
        );
      case 'expert-connection':
        return (
          <ExpertConnection
            costData={workflowData.costEstimation}
            onComplete={handleExpertConnectionComplete}
            onBack={handleBackToCostEstimation}
          />
        );
      default:
        return <WelcomeScreen onStartAssessment={handleStartAssessment} />;
    }
  };

  return (
    <div className="App">
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        {renderCurrentStep()}
        <StitchTutorialModal 
          isOpen={showTutorialModal} 
          onClose={() => setShowTutorialModal(false)} 
          onComplete={handleTutorialComplete}
        />
      </Suspense>
    </div>
  );
}

export default App;

