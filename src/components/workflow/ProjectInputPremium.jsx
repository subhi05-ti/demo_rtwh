import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2, CheckCircle, AlertCircle, Navigation, PenLine, XCircle } from 'lucide-react';
import Header from '@/components/shared/Header';

// ─── Form validation ──────────────────────────────────────────────────────────

function validateForm(data) {
  const errors = {};

  if (!data.projectName || data.projectName.trim().length < 3)
    errors.projectName = 'Project name must be at least 3 characters.';
  else if (data.projectName.trim().length > 100)
    errors.projectName = 'Project name must be under 100 characters.';

  if (!data.location || data.location.trim().length < 3)
    errors.location = 'Location is required. Use GPS or enter manually.';

  if (data.primaryUses.length === 0)
    errors.primaryUses = 'Please select at least one primary water use.';

  const residents = Number(data.residents);
  if (!data.residents || isNaN(residents))
    errors.residents = 'Please enter the number of residents.';
  else if (residents < 1 || residents > 500)
    errors.residents = 'Must be between 1 and 500.';
  else if (!Number.isInteger(residents))
    errors.residents = 'Must be a whole number.';

  if (!data.roofType)
    errors.roofType = 'Please select a roof type.';

  return errors;
}

// ─── Field error component ────────────────────────────────────────────────────

const FieldError = ({ message }) => {
  if (!message) return null;
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
      <AlertCircle className="h-3 w-3 flex-shrink-0" />
      {message}
    </p>
  );
};

// ─── GPS success badge ────────────────────────────────────────────────────────

const LocationBadge = ({ coords, address }) => (
  <div className="mt-2 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
    <div className="text-xs text-green-800">
      <p className="font-semibold">Location captured</p>
      {address && <p className="mt-0.5 break-words">{address}</p>}
      {coords && (
        <p className="mt-0.5 text-green-600">
          {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          {coords.accuracy ? ` · ±${coords.accuracy}m` : ''}
        </p>
      )}
    </div>
  </div>
);

// ─── Location Modal ───────────────────────────────────────────────────────────

const LocationModal = ({ onGPSSuccess, onManualChosen, onSkip }) => {
  const [gpsState, setGpsState] = useState('idle'); // idle | loading | success | error
  const [gpsError, setGpsError] = useState('');
  const [capturedCoords, setCapturedCoords] = useState(null);

  const handleGPS = () => {
    if (!navigator.geolocation) {
      setGpsError('Your browser does not support GPS. Please enter your location manually.');
      setGpsState('error');
      return;
    }

    setGpsState('loading');
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        };
        setCapturedCoords(coords);

        // Reverse geocode using Nominatim (free, no API key needed)
        let address = `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.lat}&lon=${coords.lng}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const json = await res.json();
          if (json?.display_name) address = json.display_name;
        } catch {
          // Nominatim failed — coordinate string is fine
        }

        setGpsState('success');
        // Short delay so user sees the success state before modal closes
        setTimeout(() => onGPSSuccess({ coords, address }), 900);
      },
      (err) => {
        setGpsState('error');
        if (err.code === 1)
          setGpsError('Location access was denied. Please allow location permission in your browser, or enter your address manually.');
        else if (err.code === 2)
          setGpsError('Location signal unavailable. Check your device GPS or enter your address manually.');
        else
          setGpsError('Could not get your location. Please try again or enter manually.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
            <MapPin className="h-7 w-7 text-blue-600" />
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-1">Set Your Project Location</h3>
          <p className="text-sm text-gray-500 mb-6">
            We use your location to fetch local rainfall data for an accurate assessment.
          </p>

          <div className="space-y-3">

            {/* GPS Button */}
            <button
              onClick={handleGPS}
              disabled={gpsState === 'loading' || gpsState === 'success'}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-70 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {gpsState === 'loading' ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Detecting your location…</>
              ) : gpsState === 'success' ? (
                <><CheckCircle className="h-4 w-4" /> Location captured!</>
              ) : (
                <><Navigation className="h-4 w-4" /> Use My Current Location (GPS)</>
              )}
            </button>

            {/* GPS error message */}
            {gpsState === 'error' && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-left">
                <p className="text-xs text-red-700 flex items-start gap-1.5">
                  <XCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                  {gpsError}
                </p>
              </div>
            )}

            {/* GPS success preview */}
            {gpsState === 'success' && capturedCoords && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-left">
                <p className="text-xs text-green-700">
                  📍 {capturedCoords.lat.toFixed(5)}, {capturedCoords.lng.toFixed(5)}
                  {capturedCoords.accuracy ? ` · ±${capturedCoords.accuracy}m accuracy` : ''}
                </p>
              </div>
            )}

            {/* Manual entry button */}
            <button
              onClick={onManualChosen}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-700 font-medium hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <PenLine className="h-4 w-4" />
              Enter Location Manually
            </button>
          </div>

          <button
            onClick={onSkip}
            className="mt-5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Manual location input ────────────────────────────────────────────────────

const ManualLocationForm = ({ value, onChange, error }) => (
  <div className="rounded-xl border-2 border-blue-200 bg-blue-50/50 p-4 space-y-2">
    <p className="text-sm font-semibold text-blue-800 flex items-center gap-1.5">
      <PenLine className="h-4 w-4" /> Enter your location manually
    </p>
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="e.g., 12 MG Road, Bengaluru, Karnataka 560001"
      className={`bg-white ${error
        ? 'border-red-400 focus:border-red-500'
        : 'border-gray-200 focus:border-blue-500'
        }`}
    />
    <p className="text-xs text-gray-500">
      Include city, state and PIN code for best results.
    </p>
    <FieldError message={error} />
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const ProjectInput = ({ onNext, onBack }) => {
  const [locationModalOpen, setLocationModalOpen] = useState(true);
  const [locationMode, setLocationMode] = useState(null); // null | 'gps' | 'manual'
  const [gpsData, setGpsData] = useState(null);

  const [formData, setFormData] = useState({
    projectName: '',
    location: '',
    roofType: '',
    residents: '',
    primaryUses: [],
    monthlyWaterUse: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // ── Location handlers ───────────────────────────────────────────────────────

  const handleGPSSuccess = ({ coords, address }) => {
    setGpsData({ coords, address });
    setLocationMode('gps');
    setLocationModalOpen(false);
    setFormData(prev => ({ ...prev, location: address }));
    setErrors(prev => ({ ...prev, location: undefined }));
  };

  const handleManualChosen = () => {
    setLocationMode('manual');
    setLocationModalOpen(false);
    setFormData(prev => ({ ...prev, location: '' }));
  };

  const handleSkip = () => {
    setLocationModalOpen(false);
    setLocationMode(null);
  };

  // ── Form handlers ───────────────────────────────────────────────────────────

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const togglePrimaryUse = (useName) => {
    setFormData(prev => {
      const exists = prev.primaryUses.includes(useName);
      const updated = exists
        ? prev.primaryUses.filter(u => u !== useName)
        : [...prev.primaryUses, useName];
      if (updated.length > 0 && errors.primaryUses)
        setErrors(e => ({ ...e, primaryUses: undefined }));
      return { ...prev, primaryUses: updated };
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      document.querySelector('[data-error="true"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    onNext({ ...formData, gpsCoords: gpsData?.coords ?? null });
  };

  const inputClass = (field) =>
    `block w-full rounded-xl border-2 bg-white/70 backdrop-blur-sm px-4 py-3 text-gray-900
     placeholder-gray-500 shadow-sm transition-all duration-200 focus:ring-4 hover:shadow-md
     ${errors[field]
       ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
       : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 hover:border-gray-300'
     }`;

  return (
    <div className="relative min-h-screen pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>

      {locationModalOpen && (
        <LocationModal
          onGPSSuccess={handleGPSSuccess}
          onManualChosen={handleManualChosen}
          onSkip={handleSkip}
        />
      )}

      <div className="flex h-full min-h-screen flex-col">
        <Header currentStep="assessment" />

        <main className="flex-1 bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-200/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

          <div className="relative mx-auto max-w-3xl px-6 py-12">
            <div className="relative rounded-3xl border border-white/20 bg-white/80 backdrop-blur-xl shadow-2xl shadow-blue-500/10">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5 pointer-events-none" />

              <div className="relative p-8 md:p-10 space-y-7">

                {/* Title */}
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Initial Assessment</h1>
                  <p className="text-sm text-gray-500 mt-1">
                    Fields marked <span className="text-red-500">*</span> are required.
                  </p>
                </div>

                {/* Error banner */}
                {submitted && Object.keys(errors).length > 0 && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-red-800">Please fix the following:</p>
                      <ul className="mt-1 text-sm text-red-700 list-disc list-inside space-y-0.5">
                        {Object.values(errors).map((msg, i) => <li key={i}>{msg}</li>)}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Project Name */}
                <div data-error={!!errors.projectName}>
                  <Label className="block text-sm font-semibold text-gray-700 mb-1">
                    Project Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.projectName}
                    onChange={(e) => handleInputChange('projectName', e.target.value)}
                    placeholder="e.g., My Home Project"
                    className={inputClass('projectName')}
                  />
                  <FieldError message={errors.projectName} />
                </div>

                {/* Location */}
                <div data-error={!!errors.location}>
                  <Label className="block text-sm font-semibold text-gray-700 mb-1">
                    Location <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">
                    Used to fetch local rainfall data for your assessment.
                  </p>

                  {/* GPS captured */}
                  {locationMode === 'gps' && gpsData && (
                    <div className="space-y-1.5">
                      <LocationBadge coords={gpsData.coords} address={gpsData.address} />
                      <button
                        type="button"
                        onClick={() => setLocationModalOpen(true)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Change location
                      </button>
                    </div>
                  )}

                  {/* Manual input */}
                  {locationMode === 'manual' && (
                    <div className="space-y-1.5">
                      <ManualLocationForm
                        value={formData.location}
                        onChange={(val) => handleInputChange('location', val)}
                        error={errors.location}
                      />
                      <button
                        type="button"
                        onClick={() => setLocationModalOpen(true)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Use GPS instead
                      </button>
                    </div>
                  )}

                  {/* Not yet set */}
                  {locationMode === null && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setLocationModalOpen(true)}
                        className={`w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-3 text-sm font-medium transition-all duration-200
                          ${errors.location
                            ? 'border-red-300 bg-red-50 text-red-700 hover:border-red-400'
                            : 'border-gray-300 text-gray-500 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700'
                          }`}
                      >
                        <MapPin className="h-4 w-4" />
                        Set Your Location
                      </button>
                      <FieldError message={errors.location} />
                    </div>
                  )}
                </div>

                {/* Primary Water Uses */}
                <div data-error={!!errors.primaryUses}>
                  <Label className="block text-sm font-semibold text-gray-700 mb-1">
                    Primary water uses <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">Select all that apply.</p>
                  <div className="flex flex-wrap gap-2">
                    {['Irrigation', 'Toilet flushing', 'Laundry', 'Drinking & cooking', 'Cleaning', 'Garden', 'Car wash', 'Other'].map(u => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => togglePrimaryUse(u)}
                        className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-all duration-150
                          ${formData.primaryUses.includes(u)
                            ? 'bg-blue-100 border-blue-400 text-blue-800 shadow-sm'
                            : errors.primaryUses
                              ? 'bg-white border-red-300 text-gray-700 hover:border-red-400'
                              : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.primaryUses} />
                </div>

                {/* Monthly water use — optional */}
                <div>
                  <Label className="block text-sm font-semibold text-gray-700 mb-1">
                    Typical monthly water use
                    <span className="ml-2 text-xs font-normal text-gray-400">(optional)</span>
                  </Label>
                  <Input
                    value={formData.monthlyWaterUse}
                    onChange={(e) => handleInputChange('monthlyWaterUse', e.target.value)}
                    placeholder="e.g., 8,000 liters"
                    className={inputClass('')}
                  />
                </div>

                {/* Residents + Roof Type */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div data-error={!!errors.residents}>
                    <Label className="block text-sm font-semibold text-gray-700 mb-1">
                      Number of Residents <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      max="500"
                      value={formData.residents}
                      onChange={(e) => handleInputChange('residents', e.target.value)}
                      placeholder="e.g., 4"
                      className={inputClass('residents')}
                    />
                    <FieldError message={errors.residents} />
                  </div>

                  <div data-error={!!errors.roofType}>
                    <Label className="block text-sm font-semibold text-gray-700 mb-1">
                      Roof Type <span className="text-red-500">*</span>
                    </Label>
                    <select
                      value={formData.roofType}
                      onChange={(e) => handleInputChange('roofType', e.target.value)}
                      className={inputClass('roofType')}
                    >
                      <option value="">Select roof type</option>
                      <option value="concrete">Concrete / RCC</option>
                      <option value="tiles">Tiles / Clay</option>
                      <option value="metal">Metal / GI Sheet</option>
                      <option value="asphalt">Asphalt / Shingle</option>
                      <option value="other">Other</option>
                    </select>
                    <FieldError message={errors.roofType} />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between pt-2">
                  <Button
                    type="button"
                    onClick={onBack}
                    variant="outline"
                    className="px-8 py-3 rounded-xl border-2 border-gray-300 bg-white/70 text-gray-700 font-medium hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 transform hover:scale-105 active:scale-95"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95 hover:from-blue-700 hover:to-cyan-700"
                  >
                    Proceed to Rainfall Analysis
                  </Button>
                </div>

              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProjectInput;
