import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CheckCircle, Loader2, Camera, Info,
  AlertCircle, XCircle, ScanSearch, RefreshCw,
  Ruler, LayoutGrid, Eye
} from 'lucide-react';
import Header from '@/components/shared/Header';

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

// ─── File validation ──────────────────────────────────────────────────────────

async function validateImageFile(file) {
  const errors = [];
  if (!ALLOWED_TYPES.includes(file.type)) {
    errors.push(`"${file.name}" — only JPEG, PNG, or WebP are accepted.`);
    return errors;
  }
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext))
    errors.push(`"${file.name}" has an unsupported extension (.${ext}).`);
  if (file.size === 0)
    errors.push(`"${file.name}" is empty.`);
  else if (file.size > MAX_SIZE_BYTES)
    errors.push(`"${file.name}" is ${(file.size / 1024 / 1024).toFixed(1)} MB — max is ${MAX_SIZE_MB} MB.`);
  if (errors.length > 0) return errors;

  // Magic bytes
  const magicError = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = (e) => {
      const arr = new Uint8Array(e.target.result);
      let valid = false;
      if (file.type === 'image/jpeg') valid = arr[0] === 0xff && arr[1] === 0xd8 && arr[2] === 0xff;
      else if (file.type === 'image/png') valid = arr[0] === 0x89 && arr[1] === 0x50 && arr[2] === 0x4e && arr[3] === 0x47;
      else valid = true;
      resolve(valid ? null : `"${file.name}" content doesn't match its declared type.`);
    };
    reader.onerror = () => resolve(`Could not read "${file.name}".`);
    reader.readAsArrayBuffer(file.slice(0, 8));
  });
  if (magicError) errors.push(magicError);
  return errors;
}

// ─── Convert file to base64 ───────────────────────────────────────────────────

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]); // strip data URL prefix
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Claude Vision — rooftop analysis ────────────────────────────────────────
// Calls the Anthropic API with the image and a structured prompt.
// Returns a parsed result object.

async function analyzeRooftopWithAI(file) {
  const base64 = await fileToBase64(file);

  const prompt = `You are an expert rooftop analyst for a rainwater harvesting assessment tool.

Analyze this image and respond with ONLY a JSON object — no markdown, no explanation, no extra text.

Determine:
1. Is this image relevant to rooftop analysis? (a rooftop, aerial/satellite view of a building, roofing material, or a drone photo of a roof)
2. If relevant, estimate the rooftop dimensions.

Respond with exactly this JSON structure:
{
  "isRooftop": true or false,
  "confidence": "high" | "medium" | "low",
  "reason": "one sentence explaining what you see",
  "rejectionReason": "if isRooftop is false, explain why the image was rejected in one sentence, otherwise null",
  "roofType": "flat" | "sloped" | "gabled" | "hipped" | "shed" | "complex" | "unknown",
  "roofMaterial": "concrete" | "tiles" | "metal" | "asphalt" | "terrace" | "unknown",
  "estimatedLengthFt": number or null,
  "estimatedWidthFt": number or null,
  "estimatedAreaSqFt": number or null,
  "usableAreaPercent": number between 0-100 or null,
  "orientation": "North" | "South" | "East" | "West" | "South-East" | "South-West" | "Multiple" | "unknown",
  "shadingPercent": number between 0-100 or null,
  "notes": "any important observations about the roof for rainwater harvesting (obstructions, slope, condition)"
}

Rules:
- If the image shows something completely unrelated (person, food, landscape, document, etc.) set isRooftop to false
- If the image shows a building exterior, interior, or roofing materials up-close but no measurable area, set isRooftop true but set area fields to null
- For area estimation: assume typical residential roof is 1000-3000 sqft, commercial 3000-20000 sqft
- estimatedAreaSqFt should equal estimatedLengthFt × estimatedWidthFt approximately
- usableAreaPercent accounts for obstructions like AC units, water tanks, chimneys`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: file.type, data: base64 },
          },
          { type: 'text', text: prompt },
        ],
      }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `AI analysis failed (HTTP ${response.status})`);
  }

  const data = await response.json();
  const text = data.content?.map(b => b.text ?? '').join('').trim();

  // Strip any accidental markdown fences
  const clean = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean);
  return parsed;
}

// ─── AI Analysis Result Card ──────────────────────────────────────────────────

const AIResultCard = ({ result, onAccept, onReject }) => {
  if (!result) return null;

  if (!result.isRooftop) {
    return (
      <div className="rounded-xl border-2 border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-100 rounded-full flex-shrink-0">
            <XCircle className="h-5 w-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-red-800 text-sm mb-1">Image Rejected — Not a Rooftop</h3>
            <p className="text-sm text-red-700 mb-1">{result.rejectionReason}</p>
            <p className="text-xs text-red-500">AI saw: <span className="italic">{result.reason}</span></p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            onClick={onReject}
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white text-xs"
          >
            Upload a Different Image
          </Button>
        </div>
      </div>
    );
  }

  // Rooftop accepted
  const confidenceColor = {
    high: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-orange-100 text-orange-800',
  }[result.confidence] ?? 'bg-gray-100 text-gray-700';

  return (
    <div className="rounded-xl border-2 border-green-200 bg-green-50 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-green-100 rounded-full">
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-green-800 text-sm">Rooftop Detected</h3>
            <p className="text-xs text-green-600">{result.reason}</p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${confidenceColor}`}>
          {result.confidence} confidence
        </span>
      </div>

      {/* Dimension grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg p-3 text-center border border-green-100">
          <div className="text-lg font-bold text-blue-600">
            {result.estimatedLengthFt ? `${result.estimatedLengthFt} ft` : '—'}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Est. Length</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center border border-green-100">
          <div className="text-lg font-bold text-blue-600">
            {result.estimatedWidthFt ? `${result.estimatedWidthFt} ft` : '—'}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Est. Width</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center border border-green-100">
          <div className="text-lg font-bold text-green-600">
            {result.estimatedAreaSqFt ? `${result.estimatedAreaSqFt.toLocaleString()} ft²` : '—'}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Total Area</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center border border-green-100">
          <div className="text-lg font-bold text-purple-600">
            {result.usableAreaPercent != null
              ? `${Math.round(result.estimatedAreaSqFt * result.usableAreaPercent / 100).toLocaleString()} ft²`
              : '—'}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">
            Usable ({result.usableAreaPercent ?? '?'}%)
          </div>
        </div>
      </div>

      {/* Details row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
        <div className="flex justify-between bg-white rounded-lg px-3 py-2 border border-green-100">
          <span className="text-gray-500">Roof Type</span>
          <span className="font-medium capitalize">{result.roofType ?? '—'}</span>
        </div>
        <div className="flex justify-between bg-white rounded-lg px-3 py-2 border border-green-100">
          <span className="text-gray-500">Material</span>
          <span className="font-medium capitalize">{result.roofMaterial ?? '—'}</span>
        </div>
        <div className="flex justify-between bg-white rounded-lg px-3 py-2 border border-green-100">
          <span className="text-gray-500">Orientation</span>
          <span className="font-medium">{result.orientation ?? '—'}</span>
        </div>
        <div className="flex justify-between bg-white rounded-lg px-3 py-2 border border-green-100">
          <span className="text-gray-500">Shading</span>
          <span className="font-medium">{result.shadingPercent != null ? `${result.shadingPercent}%` : '—'}</span>
        </div>
      </div>

      {/* Notes */}
      {result.notes && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          <p className="text-xs text-blue-800">
            <span className="font-semibold">AI Notes: </span>{result.notes}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2 pt-1">
        <Button
          onClick={onAccept}
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white text-xs"
        >
          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Use These Measurements
        </Button>
        <Button
          onClick={onReject}
          size="sm"
          variant="outline"
          className="text-xs border-gray-300"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1" /> Upload Different Image
        </Button>
      </div>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

export default function RooftopUploadAuto({ onNext, onBack }) {
  const [phase, setPhase] = useState('upload'); // upload | validating | analyzing | result | confirmed
  const [fileErrors, setFileErrors] = useState([]);
  const [aiError, setAiError] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [roofAreaInput, setRoofAreaInput] = useState('');
  const [roofAreaError, setRoofAreaError] = useState('');
  const [analysisStep, setAnalysisStep] = useState('');
  const fileInputRef = useRef(null);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  const resetToUpload = () => {
    setPhase('upload');
    setFileErrors([]);
    setAiError(null);
    setAiResult(null);
    setPreview(null);
    setCurrentFile(null);
    setRoofAreaInput('');
    setRoofAreaError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    resetToUpload();
    setCurrentFile(file);

    // Step 1: basic file validation
    setPhase('validating');
    setAnalysisStep('Checking file format and size…');
    const errors = await validateImageFile(file);
    if (errors.length > 0) {
      setFileErrors(errors);
      setPhase('upload');
      e.target.value = '';
      return;
    }

    // Step 2: show preview
    const url = URL.createObjectURL(file);
    setPreview(url);

    // Step 3: AI analysis
    setPhase('analyzing');
    setAnalysisStep('Sending image to AI for rooftop detection…');

    try {
      setAnalysisStep('AI is identifying roof boundaries and dimensions…');
      const result = await analyzeRooftopWithAI(file);
      setAiResult(result);
      setPhase('result');

      // Pre-fill area if AI found it
      if (result.isRooftop && result.estimatedAreaSqFt) {
        setRoofAreaInput(String(result.estimatedAreaSqFt));
      }
    } catch (err) {
      setAiError(err.message ?? 'AI analysis failed. Please try again.');
      setPhase('result');
    }
  };

  const handleAcceptAI = () => {
    setPhase('confirmed');
  };

  const handleRoofAreaChange = (e) => {
    const val = e.target.value;
    setRoofAreaInput(val);
    const num = Number(val);
    if (!val || isNaN(num)) setRoofAreaError('Please enter the roof area.');
    else if (num <= 0)      setRoofAreaError('Roof area must be greater than 0.');
    else if (num > 100000)  setRoofAreaError('Value seems too large. Please check.');
    else                    setRoofAreaError('');
  };

  const handleProceed = () => {
    if (!roofAreaInput) { setRoofAreaError('Please confirm the roof area before proceeding.'); return; }
    if (roofAreaError) return;

    const usableArea = aiResult?.usableAreaPercent
      ? Math.round(Number(roofAreaInput) * aiResult.usableAreaPercent / 100)
      : Math.round(Number(roofAreaInput) * 0.85);

    onNext({
      roofAnalysis: {
        totalArea:        Number(roofAreaInput),
        usableArea,
        roofType:         aiResult?.roofType    ?? 'unknown',
        roofMaterial:     aiResult?.roofMaterial ?? 'unknown',
        orientation:      aiResult?.orientation  ?? 'unknown',
        angle:            aiResult?.roofType === 'flat' ? '2°' : '15°',
        shadingFactors:   aiResult?.shadingPercent != null ? `${aiResult.shadingPercent}%` : '10%',
        efficiency:       aiResult?.usableAreaPercent != null ? `${aiResult.usableAreaPercent}%` : '85%',
        confidence:       aiResult?.confidence ?? 'medium',
        aiNotes:          aiResult?.notes ?? '',
        estimatedLengthFt: aiResult?.estimatedLengthFt ?? null,
        estimatedWidthFt:  aiResult?.estimatedWidthFt  ?? null,
        recommendedSystems: 2,
        potentialSavings: Math.round(Number(roofAreaInput) * 12),
      },
      roofArea: roofAreaInput,
    });
  };

  const progressPct = { upload: 0, validating: 20, analyzing: 60, result: 90, confirmed: 100 }[phase] ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30"
      style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="roof-analysis" />

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-6">

        {/* ── Title card ── */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Step 3: Rooftop Analysis
            </CardTitle>
            <p className="text-gray-600">
              Upload a rooftop photo — our AI will verify it and estimate dimensions automatically.
            </p>
          </CardHeader>

          <CardContent className="space-y-5 pb-6">

            {/* Info bar */}
            <div className="flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 px-4 py-2.5 text-sm text-blue-700">
              <Eye className="h-4 w-4 flex-shrink-0" />
              <span>
                AI checks every image — only rooftop photos are accepted.
                Irrelevant images (people, food, documents, etc.) will be rejected.
              </span>
            </div>

            {/* File errors */}
            {fileErrors.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">File rejected</p>
                    {fileErrors.map((e, i) => <p key={i} className="text-sm text-red-700">• {e}</p>)}
                  </div>
                </div>
                <p className="text-xs text-red-500 mt-2 pl-6">
                  Accepted: JPEG, PNG, WebP · Max {MAX_SIZE_MB} MB
                </p>
              </div>
            )}

            {/* Upload zone — only shown in upload phase */}
            {(phase === 'upload' || phase === 'validating') && (
              <div
                onClick={() => phase === 'upload' && fileInputRef.current?.click()}
                className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200
                  ${phase === 'validating'
                    ? 'border-blue-300 bg-blue-50 cursor-wait'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                  }`}
              >
                {phase === 'validating' ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                    <p className="text-sm text-blue-600 font-medium">Validating file…</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-blue-100 rounded-2xl">
                      <Camera className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Click to upload your rooftop image</p>
                      <p className="text-sm text-gray-500 mt-1">
                        JPEG · PNG · WebP · max {MAX_SIZE_MB} MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Analyzing phase */}
            {phase === 'analyzing' && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-6">
                <div className="flex flex-col items-center gap-4">
                  {/* Preview thumbnail */}
                  {preview && (
                    <div className="relative">
                      <img src={preview} alt="Uploading" className="w-32 h-32 object-cover rounded-xl shadow-md" />
                      <div className="absolute inset-0 rounded-xl bg-blue-900/30 flex items-center justify-center">
                        <ScanSearch className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  )}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                      <p className="font-semibold text-blue-800">AI Rooftop Analysis</p>
                    </div>
                    <p className="text-sm text-blue-600">{analysisStep}</p>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full max-w-sm">
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-700"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-blue-500 text-right mt-1">{progressPct}%</p>
                  </div>
                </div>
              </div>
            )}

            {/* AI error */}
            {phase === 'result' && aiError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">AI analysis failed</p>
                    <p className="text-sm text-red-700">{aiError}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={resetToUpload} variant="outline" className="text-xs">
                    <RefreshCw className="h-3.5 w-3.5 mr-1" /> Try Again
                  </Button>
                  <Button
                    size="sm"
                    className="text-xs bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => setPhase('confirmed')}
                  >
                    Skip AI — Enter Area Manually
                  </Button>
                </div>
              </div>
            )}

            {/* AI result */}
            {phase === 'result' && aiResult && (
              <div className="space-y-4">
                {/* Preview */}
                {preview && (
                  <div className="relative rounded-xl overflow-hidden shadow-md max-h-64">
                    <img src={preview} alt="Rooftop" className="w-full object-cover max-h-64" />
                    <div className="absolute top-2 right-2">
                      {aiResult.isRooftop
                        ? <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full font-medium">✓ Rooftop</span>
                        : <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full font-medium">✗ Not a rooftop</span>
                      }
                    </div>
                  </div>
                )}
                <AIResultCard
                  result={aiResult}
                  onAccept={handleAcceptAI}
                  onReject={resetToUpload}
                />
              </div>
            )}

            {/* Confirmed — show area confirmation + details */}
            {phase === 'confirmed' && (
              <div className="space-y-5">
                {/* Preview */}
                {preview && (
                  <div className="relative rounded-xl overflow-hidden shadow-md max-h-48">
                    <img src={preview} alt="Rooftop" className="w-full object-cover max-h-48" />
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full font-medium">
                        ✓ AI Verified
                      </span>
                    </div>
                  </div>
                )}

                {/* Summary of AI findings */}
                {aiResult?.isRooftop && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600">
                        {aiResult.estimatedAreaSqFt
                          ? `${aiResult.estimatedAreaSqFt.toLocaleString()} ft²`
                          : '— ft²'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">AI Estimated Total Area</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <div className="text-2xl font-bold text-green-600">
                        {aiResult.estimatedAreaSqFt && aiResult.usableAreaPercent
                          ? `${Math.round(aiResult.estimatedAreaSqFt * aiResult.usableAreaPercent / 100).toLocaleString()} ft²`
                          : '— ft²'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Estimated Usable Area</div>
                    </div>
                  </div>
                )}

                {/* Roof area confirmation input */}
                <div className="bg-white rounded-xl border-2 border-blue-100 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Ruler className="h-4 w-4 text-blue-500" />
                    <label className="text-sm font-semibold text-gray-700">
                      Confirm Roof Area (sq ft) <span className="text-red-500">*</span>
                    </label>
                  </div>
                  <Input
                    type="number"
                    value={roofAreaInput}
                    onChange={handleRoofAreaChange}
                    placeholder="e.g., 1500"
                    className={roofAreaError
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-gray-200 focus:border-blue-500'
                    }
                  />
                  {roofAreaError
                    ? <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{roofAreaError}</p>
                    : <p className="text-xs text-gray-500">AI-estimated value pre-filled. Adjust if needed.</p>
                  }
                </div>

                {/* AI detail rows */}
                {aiResult?.isRooftop && (
                  <div className="bg-white rounded-xl border p-4 space-y-2">
                    <p className="text-sm font-semibold text-gray-700 flex items-center gap-1.5 mb-3">
                      <LayoutGrid className="h-4 w-4 text-blue-500" /> Roof Details (from AI)
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-500">Length</span><span className="font-medium">{aiResult.estimatedLengthFt ? `${aiResult.estimatedLengthFt} ft` : '—'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Width</span><span className="font-medium">{aiResult.estimatedWidthFt ? `${aiResult.estimatedWidthFt} ft` : '—'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Roof Type</span><span className="font-medium capitalize">{aiResult.roofType}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Material</span><span className="font-medium capitalize">{aiResult.roofMaterial}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Orientation</span><span className="font-medium">{aiResult.orientation}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Shading</span><span className="font-medium">{aiResult.shadingPercent != null ? `${aiResult.shadingPercent}%` : '—'}</span></div>
                    </div>
                    {aiResult.notes && (
                      <div className="mt-2 text-xs text-blue-700 bg-blue-50 rounded-lg p-2">
                        <span className="font-semibold">Notes: </span>{aiResult.notes}
                      </div>
                    )}
                  </div>
                )}

                {/* Harvestable volume card */}
                <div className="bg-white rounded-xl border p-4 space-y-2">
                  <p className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <Info className="h-4 w-4 text-blue-500" /> Harvestable Volume Estimate
                  </p>
                  <div className="grid grid-cols-1 gap-1 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Roof Area</span><span className="font-medium">{roofAreaInput || '—'} sq ft</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Annual Rainfall (example)</span><span className="font-medium">800 mm</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Runoff Coefficient</span><span className="font-medium">0.8</span></div>
                    <div className="flex justify-between pt-1 border-t">
                      <span className="text-gray-500">Est. Harvestable Volume</span>
                      <span className="font-semibold text-blue-700">
                        {(() => {
                          const sqft = Number(roofAreaInput) || 0;
                          const liters = Math.round(sqft * 0.092903 * 800 * 0.8);
                          return sqft > 0 ? `${liters.toLocaleString()} L/year` : '—';
                        })()}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">Rainfall figure is example only — actual value from your location analysis is used in the final report.</p>
                </div>

                {/* Upload different image */}
                <button
                  onClick={resetToUpload}
                  className="text-xs text-blue-500 hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="h-3 w-3" /> Upload a different image
                </button>
              </div>
            )}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack} className="px-6 py-2">
            Back to Rainfall Analysis
          </Button>
          <Button
            onClick={handleProceed}
            disabled={phase !== 'confirmed' || !roofAreaInput || !!roofAreaError}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed to Feasibility & Design
          </Button>
        </div>
      </div>
    </div>
  );
}
