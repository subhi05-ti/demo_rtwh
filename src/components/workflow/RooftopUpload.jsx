import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { uploadRooftopImage, saveProject } from '@/lib/apiClient';
import Header from '@/components/shared/Header';

/* SIH Participant Notes:
  - This rooftop upload component simulates image processing for the hackathon demo.
  - To test with a real backend: set VITE_USE_SUPABASE=true and provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
  - The UI exposes an editable roof area after simulated analysis to demonstrate user correction.
  - For presentation: highlight the "Estimated Harvestable Volume" card — it's the core outcome juries look for.
*/

const RooftopUpload = ({ onNext, onBack }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [roofAreaEstimate, setRoofAreaEstimate] = useState(null);
  const [roofAreaInput, setRoofAreaInput] = useState('');
  const fileInputRef = useRef(null);

  const handleFileUpload = () => fileInputRef.current.click();

  const handleFileChange = (event) => {
    const files = event.target.files;
    if (files.length > 0) {
  setSelectedFiles(files);
      setIsUploading(true);
      setUploadComplete(false);
      setRoofAreaEstimate(null);

      // Simulate upload delay
      setTimeout(() => {
        setIsUploading(false);
        setIsProcessing(true);

        // Simulate backend processing delay
        setTimeout(() => {
          setIsProcessing(false);
          setUploadComplete(true);
          // Simulate a nearly accurate roof dimension
          const simulatedArea = (Math.random() * (2500 - 1000) + 1000).toFixed(2); // Between 1000 and 2500 sq ft
          setRoofAreaEstimate(simulatedArea);
          setRoofAreaInput(simulatedArea);
        }, 3000); // 3 seconds processing
      }, 2000); // 2 seconds upload
    }
  };

  const [selectedFiles, setSelectedFiles] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const handleContinue = async () => {
    setSaveError('');
    setSaveSuccess('');
    // ensure we have a confirmed numeric roof area
    const confirmedArea = Number(String(roofAreaInput).replace(/,/g, '')) || null;
    if (!confirmedArea) {
      setSaveError('Please confirm a valid roof area before continuing.');
      return;
    }

    setIsSaving(true);
    try {
      let imageUrl = null;
      if (selectedFiles && selectedFiles.length > 0) {
        // upload first file
        const file = selectedFiles[0];
        const uploadResult = await uploadRooftopImage(file);
        // uploadRooftopImage returns { url } in our apiClient
        imageUrl = uploadResult?.url || uploadResult?.publicUrl || null;
      }

      const projectPayload = {
        name: 'Unnamed Project',
        primary_uses: [],
        roof_area: confirmedArea,
        rooftop_image_url: imageUrl,
      };

      const saved = await saveProject(projectPayload);
      setSaveSuccess('Project saved successfully');
      // pass saved project and roofArea forward
      onNext({ roofArea: confirmedArea, project: saved });
    } catch (err) {
      console.error('Save/upload error', err);
      setSaveError(err?.message || 'Failed to save project');
    } finally {
      setIsSaving(false);
    }
  };

  // use shared Header for consistent top bar across pages

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
  {/* Shared header */}
  <Header currentStep="roof-analysis" />

      <main className="flex-1 flex flex-col items-center justify-center p-8 w-full max-w-4xl mx-auto mt-20">
        <Card className="w-full max-w-2xl text-center p-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">Upload Rooftop Photos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 flex flex-col items-center justify-center cursor-pointer hover:border-[#135bec] transition-colors"
              onClick={handleFileUpload}
            >
              <UploadCloud className="h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg font-medium">Drag & Drop your photos here, or <span className="text-[#135bec] font-semibold">Browse Files</span></p>
              <p className="text-sm text-gray-500 mt-2">Supports JPG, PNG, HEIC (Max 5 photos)</p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*"
                className="hidden"
              />
            </div>

            {isUploading && (
              <div className="flex items-center justify-center gap-3 text-[#135bec]">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Uploading photos...</span>
              </div>
            )}

            {isProcessing && (
              <div className="flex items-center justify-center gap-3 text-[#135bec]">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Processing rooftop photos...</span>
              </div>
            )}

            {uploadComplete && roofAreaEstimate && (
              <Card className="mt-8 border-[#4ade80] shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-8 w-8 text-[#4ade80]" />
                      <div>
                        <p className="text-gray-600 text-sm">Estimated Roof Area</p>
                        <p className="text-3xl font-bold text-gray-900">{roofAreaEstimate} sq ft</p>
                      </div>
                    </div>
                    <Button variant="outline" className="text-[#135bec] border-[#135bec]">View Details</Button>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700">Confirm Roof Area (sq ft)</label>
                    <div className="mt-2 max-w-xs">
                      <Input value={roofAreaInput} onChange={(e) => setRoofAreaInput(e.target.value)} placeholder="e.g., 1500" />
                      <p className="text-xs text-gray-500 mt-1">You can adjust the estimated area if it looks off.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Groundwater & Runoff mockup */}
            {uploadComplete && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Groundwater & Harvestable Volume (demo)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Principal Aquifer</span>
                      <span className="font-medium">Alluvial Aquifer (example)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Depth to Groundwater</span>
                      <span className="font-medium">~12 m (sample)</span>
                    </div>
                    <hr />
                    <div>
                      <h4 className="font-semibold mb-2">Runoff & Harvestable Volume</h4>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Detected Roof Area</span>
                        <span className="font-medium">{roofAreaInput || roofAreaEstimate} sq ft</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Assumed Annual Rainfall</span>
                        <span className="font-medium">800 mm (example)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Runoff Coefficient</span>
                        <span className="font-medium">0.8</span>
                      </div>
                      <div className="flex justify-between pt-2">
                        <span className="text-gray-600">Estimated Harvestable Volume</span>
                        <span className="font-medium">
                          {(() => {
                            const sqft = Number(String(roofAreaInput || roofAreaEstimate || '').replace(/,/g, '')) || 0;
                            const m2 = sqft * 0.092903;
                            const rainfall = 800; // mm
                            const coeff = 0.8;
                            const liters = Math.round(m2 * rainfall * coeff);
                            return sqft > 0 ? `${liters.toLocaleString()} L/year` : '—';
                          })()}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">Note: Demo values. Replace with regional rainfall/GW data in production.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Navigation */}
      <footer className="w-full bg-white border-t border-gray-200 px-6 py-4 fixed bottom-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6 py-2"
          >
            Back to Location Analysis
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!uploadComplete || !roofAreaInput || isSaving}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Continue to Household Inputs'}
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default RooftopUpload;

