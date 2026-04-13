import React, { useState } from 'react';
import './App.css';
import WelcomeScreen from './components/workflow/WelcomeScreen';
import StitchTutorialModal from './components/workflow/StitchTutorialModal';
import ProjectInput from './components/workflow/ProjectInput';
import LocationAnalysis from './components/workflow/LocationAnalysis';
import RooftopUpload from './components/workflow/RooftopUpload';
import HouseholdInputs from './components/workflow/HouseholdInputs';
import SystemRecommendations from './components/workflow/SystemRecommendations';
import PremiumFeatures from './components/workflow/PremiumFeatures';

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
    setShowTutorialModal(false);
    setCurrentStep('project-input');
    setWorkflowData({});
  };

  const handlePremiumFeaturesComplete = () => {
    setCurrentStep("landing");
  };

  const handleBackToSystemRecommendations = () => {
    setCurrentStep("system-recommendations");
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
    setCurrentStep("household-inputs");
  };

  const handleHouseholdInputsNext = (data) => {
    setWorkflowData(prev => ({ ...prev, householdInputs: data }));
    setCurrentStep("system-recommendations");
  };

  const handleSystemRecommendationsNext = (data) => {
    setWorkflowData(prev => ({ ...prev, systemRecommendations: data }));
    setCurrentStep("premium-features");
  };

  const handleBackToRoofAnalysis = () => {
    setCurrentStep("roof-analysis");
  };

  const handleBackToHouseholdInputs = () => {
    setCurrentStep("household-inputs");
  };

  const handleBackToLocationAnalysis = () => {
    setCurrentStep("location-analysis");
  };

  const handleBackToProjectInput = () => {
    setCurrentStep("project-input");
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'landing':
        return <WelcomeSc  const renderCurrentStep = () => {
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
      case 'household-inputs':
        return (
          <HouseholdInputs
            onNext={handleHouseholdInputsNext}
            onBack={handleBackToRoofAnalysis}
          />
        );
      case 'system-recommendations':
        return (
          <SystemRecommendations
            householdData={workflowData.householdInputs}
            onNext={handleSystemRecommendationsNext}
            onBack={handleBackToHouseholdInputs}
          />
        );
      case 'premium-features':
        return (
          <PremiumFeatures
            systemData={workflowData.systemRecommendations}
            onBack={handleBackToSystemRecommendations}
            onComplete={handlePremiumFeaturesComplete}
          />
        );
      default:
        return <WelcomeScreen onStartAssessment={handleStartAssessment} />;
    }
  };

  const handleTutorialComplete = (skipped) => {
    setShowTutorialModal(false);
    setCurrentStep("project-input");
  };n (
    <div className="App">
      {renderCurrentStep()}
      <StitchTutorialModal 
        isOpen={showTutorialModal} 
        onClose={() => setShowTutorialModal(false)} 
        onComplete={handleTutorialComplete}
      />
    </div>
  );
}

export default App;

