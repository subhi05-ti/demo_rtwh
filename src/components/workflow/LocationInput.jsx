import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Search, Loader2, ChevronRight, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const LocationInput = ({ onNext, onBack }) => {
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationData, setLocationData] = useState(null);
  const [rainfallData, setRainfallData] = useState(null);

  // Mock rainfall data for demonstration
  const mockAnnualData = [
    { year: '2019', rainfall: 850 },
    { year: '2020', rainfall: 920 },
    { year: '2021', rainfall: 780 },
    { year: '2022', rainfall: 1050 },
    { year: '2023', rainfall: 890 },
    { year: '2024', rainfall: 940 }
  ];

  const mockMonthlyData = [
    { month: 'Jan', rainfall: 15 },
    { month: 'Feb', rainfall: 25 },
    { month: 'Mar', rainfall: 35 },
    { month: 'Apr', rainfall: 45 },
    { month: 'May', rainfall: 85 },
    { month: 'Jun', rainfall: 180 },
    { month: 'Jul', rainfall: 220 },
    { month: 'Aug', rainfall: 195 },
    { month: 'Sep', rainfall: 125 },
    { month: 'Oct', rainfall: 65 },
    { month: 'Nov', rainfall: 30 },
    { month: 'Dec', rainfall: 20 }
  ];

  const handleLocationSubmit = async () => {
    if (!location.trim()) return;

    setLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock location data
    setLocationData({
      address: location,
      coordinates: { lat: 28.6139, lng: 77.2090 },
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      climateZone: 'Semi-Arid',
      averageRainfall: 890
    });

    setRainfallData({
      annual: mockAnnualData,
      monthly: mockMonthlyData,
      totalAnnual: 890,
      rainyDays: 45,
      peakMonth: 'July'
    });

    setLoading(false);
  };

  const handleNext = () => {
    onNext({ locationData, rainfallData });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Location Analysis</h1>
          <p className="text-gray-600">Enter your location to analyze rainfall patterns and climate data</p>
        </motion.div>

        {/* Progress Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">1</div>
              <span className="text-sm font-medium text-blue-600">Location</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm">2</div>
              <span className="text-sm text-gray-500">Roof Upload</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm">3</div>
              <span className="text-sm text-gray-500">Assessment</span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  Enter Your Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Address or Area</Label>
                  <div className="flex gap-2">
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Enter your address, city, or area"
                      className="flex-1"
                      onKeyPress={(e) => e.key === 'Enter' && handleLocationSubmit()}
                    />
                    <Button
                      onClick={handleLocationSubmit}
                      disabled={loading || !location.trim()}
                      className="px-4"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8"
                  >
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-gray-600">Analyzing location and fetching rainfall data...</p>
                  </motion.div>
                )}

                {locationData && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h3 className="font-semibold text-green-800 mb-2">Location Confirmed</h3>
                      <div className="text-sm text-green-700 space-y-1">
                        <p><strong>Address:</strong> {locationData.address}</p>
                        <p><strong>City:</strong> {locationData.city}, {locationData.state}</p>
                        <p><strong>Climate Zone:</strong> {locationData.climateZone}</p>
                        <p><strong>Average Annual Rainfall:</strong> {locationData.averageRainfall}mm</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Rainfall Analysis */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            {rainfallData ? (
              <div className="space-y-6">
                {/* Annual Rainfall Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      Annual Rainfall Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={rainfallData.annual}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`${value}mm`, 'Rainfall']} />
                        <Line 
                          type="monotone" 
                          dataKey="rainfall" 
                          stroke="#2563eb" 
                          strokeWidth={3}
                          dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Monthly Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Rainfall Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={rainfallData.monthly}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`${value}mm`, 'Rainfall']} />
                        <Bar dataKey="rainfall" fill="#0891b2" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Summary Stats */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">{rainfallData.totalAnnual}mm</div>
                        <div className="text-sm text-gray-600">Annual Average</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-teal-600">{rainfallData.rainyDays}</div>
                        <div className="text-sm text-gray-600">Rainy Days</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Enter a location to view rainfall analysis</p>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex justify-between items-center mt-8"
        >
          <Button variant="outline" onClick={onBack}>
            Back to Home
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!rainfallData}
            className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white"
          >
            Continue to Roof Upload
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default LocationInput;

