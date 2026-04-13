import React, { useState } from 'react';
/*
  SIH Participant Notes:
  - Author: SIH Team (prototype lead)
  - Purpose: lightweight project/assessment capture for demo slides.
  - What to tell the jury/mentor:
    * This component collects minimal data to seed the assessment.
    * Roof area is intentionally deferred until rooftop analysis (photo/satellite).
    * Form uses in-memory state; saving persists via the workflow save step later.
  - Limitations: No backend validation here in the prototype. For production, wire to Supabase or API and validate addresses.
*/
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Header from '@/components/shared/Header';

const ProjectInput = ({ onNext, onBack }) => {
  const [showLocationModal, setShowLocationModal] = useState(true);
  const [formData, setFormData] = useState({
    projectName: '',
    location: '',
    residents: '',
  // removed openSpace - users typically don't know this reliably
  roofMaterial: '',
  roofSlope: '',
  numBathrooms: '',
  hasGutters: false,
    primaryUses: []
  });

  const togglePrimaryUse = (useName) => {
    setFormData(prev => {
      const exists = prev.primaryUses.includes(useName);
      return { ...prev, primaryUses: exists ? prev.primaryUses.filter(u => u !== useName) : [...prev.primaryUses, useName] };
    });
  };

  const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const LocationModal = ({ open, onUseCurrent, onManual, onClose }) => {
    if (!open) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h3 className="text-lg font-medium">Enter your project location</h3>
          <p className="text-sm text-gray-600 mt-2">We use location to estimate rainfall and local constraints. You can skip this for now.</p>
          <div className="mt-4 space-y-2">
            <Button onClick={onUseCurrent} className="w-full">Use My Current Location</Button>
            <Button variant="outline" onClick={onManual} className="w-full">Enter Manually</Button>
            <div className="text-center mt-2">
              <button className="text-sm text-gray-500" onClick={onClose}>Skip</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleSubmit = () => onNext(formData);

  return (
    <div className="min-h-screen bg-gray-50 p-6 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <LocationModal open={showLocationModal} onUseCurrent={() => { handleInputChange('location', 'Current Location (GPS)'); setShowLocationModal(false); }} onManual={() => setShowLocationModal(false)} onClose={() => setShowLocationModal(false)} />

      <Header currentStep="assessment" />

      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-bold mb-2">Assessment Details</h1>
        <p className="text-sm text-gray-600 mb-6">We'll ask rooftop measurements after rooftop analysis — keep this quick.</p>

        <div className="space-y-4">
          <div>
            <Label className="text-sm">Project Name</Label>
            <Input value={formData.projectName} onChange={(e) => handleInputChange('projectName', e.target.value)} placeholder="e.g., My Home Project" />
          </div>

          <div>
            <Label className="text-sm">Primary water uses</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Irrigation','Toilet flushing','Laundry','Drinking & cooking'].map(u => (
                <button key={u} type="button" onClick={() => togglePrimaryUse(u)} className={`px-3 py-1 rounded-full border ${formData.primaryUses.includes(u) ? 'bg-blue-100 border-blue-300' : 'bg-white border-gray-200'}`}>{u}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm">Number of Residents</Label>
              <Input type="number" value={formData.residents} onChange={(e) => handleInputChange('residents', e.target.value)} placeholder="e.g., 4" />
            </div>
            <div>
              <Label className="text-sm">Number of Bathrooms</Label>
              <Input type="number" value={formData.numBathrooms} onChange={(e) => handleInputChange('numBathrooms', e.target.value)} placeholder="e.g., 2" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            <div>
              <Label className="text-sm">Roof Material</Label>
              <select value={formData.roofMaterial} onChange={(e) => handleInputChange('roofMaterial', e.target.value)} className="block w-full rounded-md border border-gray-200 px-3 py-2">
                <option value="">Select</option>
                <option value="concrete">Concrete</option>
                <option value="tiles">Tiles</option>
                <option value="metal">Metal / GI Sheet</option>
                <option value="asphalt">Asphalt / Shingle</option>
              </select>
            </div>
            <div>
              <Label className="text-sm">Roof Slope</Label>
              <select value={formData.roofSlope} onChange={(e) => handleInputChange('roofSlope', e.target.value)} className="block w-full rounded-md border border-gray-200 px-3 py-2">
                <option value="">Select</option>
                <option value="flat">Flat</option>
                <option value="low">Low slope</option>
                <option value="steep">Steep</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <Label className="text-sm">Guttering</Label>
            <div className="mt-2 flex items-center gap-4">
              <label className="flex items-center gap-2"><input type="radio" name="gutters" checked={formData.hasGutters === true} onChange={() => handleInputChange('hasGutters', true)} /> Yes</label>
              <label className="flex items-center gap-2"><input type="radio" name="gutters" checked={formData.hasGutters === false} onChange={() => handleInputChange('hasGutters', false)} /> No</label>
            </div>
            <p className="text-xs text-gray-500 mt-2">Knowing if your roof has gutters helps estimate collection efficiency.</p>
          </div>
        </div>

        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={onBack}>Back</Button>
          <Button onClick={handleSubmit}>Continue</Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectInput;

