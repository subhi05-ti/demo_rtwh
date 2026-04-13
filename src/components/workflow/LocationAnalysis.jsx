import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { MapPin, Cloud, Droplets, TrendingUp, Calendar, Info, AlertCircle, Loader2 } from 'lucide-react';
import Header from '@/components/shared/Header';

// ─── Open-Meteo API fetcher ───────────────────────────────────────────────────
// Free, no API key, works globally including all Indian cities.
// Docs: https://open-meteo.com/en/docs/historical-weather-api

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/**
 * Fetch daily historical weather from Open-Meteo archive for a given year.
 * Returns arrays of daily precipitation_sum, temperature_2m_mean, relative_humidity_2m_mean.
 */
async function fetchYearData(lat, lng, year) {
  const url =
    `https://archive-api.open-meteo.com/v1/archive` +
    `?latitude=${lat}&longitude=${lng}` +
    `&start_date=${year}-01-01&end_date=${year}-12-31` +
    `&daily=precipitation_sum,temperature_2m_mean,relative_humidity_2m_mean` +
    `&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo error ${res.status}`);
  const json = await res.json();
  return json.daily; // { time[], precipitation_sum[], temperature_2m_mean[], relative_humidity_2m_mean[] }
}

/**
 * Aggregate daily data into 12 monthly totals/averages.
 * precipitation → sum per month (mm)
 * temperature   → mean per month (°C)
 * humidity      → mean per month (%)
 */
function aggregateMonthly(daily) {
  const months = Array.from({ length: 12 }, () => ({
    precipSum: 0, precipDays: 0,
    tempSum: 0, tempCount: 0,
    humSum: 0, humCount: 0,
  }));

  daily.time.forEach((dateStr, i) => {
    const m = new Date(dateStr).getMonth(); // 0-11
    const prec = daily.precipitation_sum?.[i];
    const temp = daily.temperature_2m_mean?.[i];
    const hum  = daily.relative_humidity_2m_mean?.[i];

    if (prec != null && !isNaN(prec)) {
      months[m].precipSum  += prec;
      if (prec > 1) months[m].precipDays += 1; // count days with >1mm as rainy
    }
    if (temp != null && !isNaN(temp)) { months[m].tempSum += temp; months[m].tempCount++; }
    if (hum  != null && !isNaN(hum))  { months[m].humSum  += hum;  months[m].humCount++; }
  });

  return months.map((m, i) => ({
    month: MONTH_LABELS[i],
    rainfall:    Math.round(m.precipSum),
    temperature: m.tempCount  ? Math.round(m.tempSum  / m.tempCount) : null,
    humidity:    m.humCount   ? Math.round(m.humSum   / m.humCount)  : null,
    rainyDays:   m.precipDays,
  }));
}

/**
 * Main data fetcher — pulls last 6 complete years and returns shaped data
 * matching exactly what the charts expect.
 */
async function fetchWeatherData(lat, lng) {
  const currentYear = new Date().getFullYear();
  // Use last 6 complete years (avoid current partial year)
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 6 + i); // e.g. 2019-2024

  // Fetch all years in parallel
  const yearlyRaw = await Promise.all(years.map(y => fetchYearData(lat, lng, y)));

  // Build yearly trend (total annual rainfall + efficiency proxy)
  const yearlyTrend = yearlyRaw.map((daily, i) => {
    const totalRain = daily.precipitation_sum
      ?.reduce((a, v) => a + (v ?? 0), 0) ?? 0;
    return {
      year: String(years[i]),
      rainfall: Math.round(totalRain),
      efficiency: Math.min(99, Math.round(60 + (totalRain / 20))), // proxy for display
    };
  });

  // Use most recent complete year for monthly breakdown
  const latestMonthly = aggregateMonthly(yearlyRaw[yearlyRaw.length - 1]);

  // Compute 6-year average monthly (for smoother display)
  const avgMonthly = MONTH_LABELS.map((label, mi) => {
    const entries = yearlyRaw.map(daily => aggregateMonthly(daily)[mi]);
    return {
      month: label,
      rainfall:    Math.round(entries.reduce((a, e) => a + e.rainfall, 0)    / entries.length),
      temperature: Math.round(entries.reduce((a, e) => a + (e.temperature ?? 0), 0) / entries.length),
      humidity:    Math.round(entries.reduce((a, e) => a + (e.humidity ?? 0), 0)    / entries.length),
      rainyDays:   Math.round(entries.reduce((a, e) => a + e.rainyDays, 0)   / entries.length),
    };
  });

  const annualRainfall = Math.round(
    avgMonthly.reduce((a, m) => a + m.rainfall, 0)
  );
  const totalRainyDays = avgMonthly.reduce((a, m) => a + m.rainyDays, 0);
  const avgIntensity = totalRainyDays > 0
    ? +(annualRainfall / totalRainyDays).toFixed(1)
    : 0;

  // Seasonal breakdown (Indian climate seasons)
  const monsoon    = [5,6,7,8].reduce((a, i) => a + avgMonthly[i].rainfall, 0);
  const postMonsoon= [9,10].reduce((a, i) => a + avgMonthly[i].rainfall, 0);
  const winter     = [11,0,1].reduce((a, i) => a + avgMonthly[i].rainfall, 0);
  const preMonsoon = [2,3,4].reduce((a, i) => a + avgMonthly[i].rainfall, 0);
  const total      = monsoon + postMonsoon + winter + preMonsoon || 1;

  const seasonal = [
    { name: 'Monsoon (Jun-Sep)',      value: Math.round((monsoon     / total) * 100), color: '#135bec' },
    { name: 'Post-Monsoon (Oct-Nov)', value: Math.round((postMonsoon / total) * 100), color: '#4ade80' },
    { name: 'Winter (Dec-Feb)',       value: Math.round((winter      / total) * 100), color: '#f59e0b' },
    { name: 'Pre-Monsoon (Mar-May)',  value: Math.round((preMonsoon  / total) * 100), color: '#ef4444' },
  ];

  // Harvest potential
  let harvestPotential = 'Low';
  if (annualRainfall > 1200) harvestPotential = 'Excellent';
  else if (annualRainfall > 800) harvestPotential = 'High';
  else if (annualRainfall > 500) harvestPotential = 'Moderate';

  // Climate zone (rough classification)
  let climateZone = 'Semi-Arid';
  if (annualRainfall > 2000) climateZone = 'Tropical Wet';
  else if (annualRainfall > 1200) climateZone = 'Tropical Monsoon';
  else if (annualRainfall > 700) climateZone = 'Tropical Savanna';
  else if (annualRainfall > 400) climateZone = 'Semi-Arid';
  else climateZone = 'Arid';

  return {
    monthly: avgMonthly,          // used by bar + seasonal charts
    yearly:  yearlyTrend,         // used by line chart
    seasonal,
    summary: {
      annualRainfall,
      rainyDays: totalRainyDays,
      averageIntensity: avgIntensity,
      harvestPotential,
      climateZone,
      avgTemperature: Math.round(avgMonthly.reduce((a,m) => a + m.temperature, 0) / 12),
      avgHumidity:    Math.round(avgMonthly.reduce((a,m) => a + m.humidity,    0) / 12),
      dataSource: 'Open-Meteo ERA5 · 6-year average',
      yearsUsed: years,
    },
  };
}

// ─── Loading screen ───────────────────────────────────────────────────────────

const LoadingScreen = ({ locationName }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
    <div className="text-center max-w-sm px-4">
      <div className="inline-flex p-4 bg-blue-100 rounded-full mb-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Fetching Rainfall Data</h2>
      <p className="text-gray-600 mb-1">Analysing 6 years of climate data…</p>
      {locationName && (
        <p className="text-sm text-blue-600 font-medium flex items-center justify-center gap-1 mt-2">
          <MapPin className="h-3.5 w-3.5" /> {locationName}
        </p>
      )}
      <p className="text-xs text-gray-400 mt-3">Source: Open-Meteo ERA5 reanalysis</p>
    </div>
  </div>
);

// ─── Error screen ─────────────────────────────────────────────────────────────

const ErrorScreen = ({ error, onRetry, onBack }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
    <div className="text-center max-w-sm px-4">
      <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
        <AlertCircle className="h-10 w-10 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Could not fetch weather data</h2>
      <p className="text-sm text-gray-600 mb-4">{error}</p>
      <div className="flex gap-3 justify-center">
        <Button variant="outline" onClick={onBack}>Go Back</Button>
        <Button onClick={onRetry} className="bg-blue-600 text-white hover:bg-blue-700">Retry</Button>
      </div>
    </div>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const LocationAnalysis = ({ projectData, onNext, onBack }) => {
  const [isLoading, setIsLoading]   = useState(true);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError]           = useState(null);

  // Extract coords from projectData (set by GPS in ProjectInputPremium)
  const coords  = projectData?.gpsCoords;
  const locName = projectData?.location ?? projectData?.locationData?.address ?? null;

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let lat, lng;

      if (coords?.lat && coords?.lng) {
        // GPS coords available — use directly
        lat = coords.lat;
        lng = coords.lng;
      } else if (locName) {
        // No GPS — geocode the address string via Nominatim
        const geo = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locName)}&format=json&limit=1`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const geoJson = await geo.json();
        if (!geoJson?.length) throw new Error('Could not find coordinates for the entered location. Please go back and re-enter the address.');
        lat = parseFloat(geoJson[0].lat);
        lng = parseFloat(geoJson[0].lon);
      } else {
        // Absolute fallback — New Delhi
        lat = 28.6139;
        lng = 77.2090;
      }

      const data = await fetchWeatherData(lat, lng);
      setAnalysisData(data);
    } catch (err) {
      setError(err.message ?? 'An unexpected error occurred while fetching weather data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  if (isLoading) return <LoadingScreen locationName={locName} />;
  if (error)     return <ErrorScreen error={error} onRetry={loadData} onBack={onBack} />;

  const { monthly, yearly, seasonal, summary } = analysisData;

  // Harvest potential per season (based on actual rainfall share)
  const monsoonShare    = seasonal.find(s => s.name.includes('Monsoon ('))?.value ?? 0;
  const postMonsoonShare= seasonal.find(s => s.name.includes('Post'))?.value ?? 0;
  const winterShare     = seasonal.find(s => s.name.includes('Winter'))?.value ?? 0;
  const preMonsoonShare = seasonal.find(s => s.name.includes('Pre'))?.value ?? 0;

  const seasonRating = (pct) => {
    if (pct >= 50) return 'Excellent';
    if (pct >= 25) return 'Good';
    if (pct >= 10) return 'Moderate';
    return 'Low';
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="location-analysis" />

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Location + data source banner */}
        {locName && (
          <div className="mb-6 flex items-center gap-2 text-sm text-gray-600 bg-white rounded-xl px-4 py-3 shadow-sm border">
            <MapPin className="h-4 w-4 text-blue-500 flex-shrink-0" />
            <span className="truncate">{locName}</span>
            <span className="ml-auto flex-shrink-0 text-xs text-gray-400">{summary.dataSource}</span>
          </div>
        )}

        {/* Summary Cards — same layout, now real values */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Droplets className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Annual Rainfall</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.annualRainfall}mm</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Rainy Days / yr</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.rainyDays}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Avg Intensity</p>
                  <p className="text-2xl font-bold text-gray-900">{summary.averageIntensity}mm/day</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Cloud className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Climate Zone</p>
                  <p className="text-lg font-bold text-gray-900">{summary.climateZone}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts — identical layout, real data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

          {/* Monthly Rainfall Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="h-5 w-5 text-[#135bec]" />
                Monthly Rainfall Distribution
              </CardTitle>
              <p className="text-xs text-gray-400">6-year average (mm) · ERA5</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => [`${v} mm`, 'Rainfall']} />
                  <Bar dataKey="rainfall" fill="#135bec" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 6-Year Rainfall Trend Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#135bec]" />
                6-Year Rainfall Trend
              </CardTitle>
              <p className="text-xs text-gray-400">{summary.yearsUsed[0]}–{summary.yearsUsed[summary.yearsUsed.length - 1]} · actual totals</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={yearly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(v) => [`${v} mm`, 'Annual Rainfall']} />
                  <Line
                    type="monotone"
                    dataKey="rainfall"
                    stroke="#135bec"
                    strokeWidth={3}
                    dot={{ fill: '#135bec', strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Temperature & Humidity Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#135bec]" />
                Temperature & Humidity (Monthly Avg)
              </CardTitle>
              <p className="text-xs text-gray-400">6-year average · ERA5</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="temp" orientation="left"  label={{ value: '°C', position: 'insideLeft', offset: 10 }} />
                  <YAxis yAxisId="hum"  orientation="right" label={{ value: '%', position: 'insideRight', offset: 10 }} />
                  <Tooltip formatter={(v, name) => name === 'temperature' ? [`${v}°C`, 'Temp'] : [`${v}%`, 'Humidity']} />
                  <Line yAxisId="temp" type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="temperature" />
                  <Line yAxisId="hum"  type="monotone" dataKey="humidity"    stroke="#06b6d4" strokeWidth={2} dot={{ r: 4 }} name="humidity" />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-2 text-xs text-gray-500 justify-center">
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-red-500 inline-block" /> Temperature (°C)</span>
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-cyan-500 inline-block" /> Humidity (%)</span>
              </div>
            </CardContent>
          </Card>

          {/* Seasonal Pie + Harvest Assessment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-[#135bec]" />
                Seasonal Distribution & Harvest Potential
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={seasonal}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    dataKey="value"
                    label={({ name, value }) => `${value}%`}
                  >
                    {seasonal.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, _, p) => [`${v}%`, p.payload.name]} />
                </PieChart>
              </ResponsiveContainer>

              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Overall Potential</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  {summary.harvestPotential}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Monsoon (Jun–Sep)</span><span className="font-medium">{seasonRating(monsoonShare)}</span></div>
                <div className="flex justify-between"><span>Post-Monsoon (Oct–Nov)</span><span className="font-medium">{seasonRating(postMonsoonShare)}</span></div>
                <div className="flex justify-between"><span>Winter (Dec–Feb)</span><span className="font-medium">{seasonRating(winterShare)}</span></div>
                <div className="flex justify-between"><span>Pre-Monsoon (Mar–May)</span><span className="font-medium">{seasonRating(preMonsoonShare)}</span></div>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Recommendation:</strong> Based on {summary.annualRainfall}mm annual rainfall
                  ({summary.climateZone}), consider a system with{' '}
                  {summary.annualRainfall > 1000 ? '20,000–30,000L' : summary.annualRainfall > 600 ? '10,000–20,000L' : '5,000–10,000L'} storage capacity.
                  Avg temperature {summary.avgTemperature}°C · Avg humidity {summary.avgHumidity}%.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack} className="px-6 py-2">
            Back to Initial Assessment
          </Button>
          <Button
            onClick={() => onNext(analysisData)}
            className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2"
          >
            Proceed to Rooftop Analysis
          </Button>
        </div>

        {/* Data attribution */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Weather data: Open-Meteo ERA5 reanalysis · {summary.yearsUsed.join(', ')} · free & open-source
        </p>
      </div>
    </div>
  );
};

export default LocationAnalysis;
