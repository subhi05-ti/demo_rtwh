import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  CheckCircle, 
  Clock, 
  Award,
  MessageCircle,
  Calendar,
  Shield,
  DollarSign
} from 'lucide-react';
import Header from '@/components/shared/Header';

const ExpertConnection = ({ costData, onComplete, onBack }) => {
  const [selectedExpert, setSelectedExpert] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    preferredDate: '',
    budget: ''
  });
  const [showContactForm, setShowContactForm] = useState(false);

  const experts = [
    {
      id: 'expert1',
      name: 'Rajesh Kumar',
      company: 'AquaTech Solutions',
      rating: 4.9,
      experience: '12 years',
      location: 'Mumbai, Maharashtra',
      specialties: ['Residential RWH', 'Commercial Systems', 'Maintenance'],
      priceRange: '₹50,000 - ₹2,00,000',
      responseTime: 'Within 2 hours',
      verified: true,
      projects: 150,
      phone: '+91 98765 43210',
      email: 'rajesh@aquatech.com',
      description: 'Certified rainwater harvesting specialist with 12+ years of experience in residential and commercial projects across Mumbai.',
      availability: 'Available this week'
    },
    {
      id: 'expert2',
      name: 'Priya Sharma',
      company: 'GreenWater Engineers',
      rating: 4.8,
      experience: '8 years',
      location: 'Delhi, NCR',
      specialties: ['Rooftop RWH', 'Groundwater Recharge', 'System Design'],
      priceRange: '₹40,000 - ₹1,50,000',
      responseTime: 'Within 4 hours',
      verified: true,
      projects: 95,
      phone: '+91 87654 32109',
      email: 'priya@greenwater.com',
      description: 'Environmental engineer specializing in sustainable water solutions and groundwater recharge systems.',
      availability: 'Available next week'
    },
    {
      id: 'expert3',
      name: 'Amit Patel',
      company: 'WaterWise Consultants',
      rating: 4.7,
      experience: '15 years',
      location: 'Bangalore, Karnataka',
      specialties: ['Industrial RWH', 'Large Scale Systems', 'Compliance'],
      priceRange: '₹75,000 - ₹3,00,000',
      responseTime: 'Within 6 hours',
      verified: true,
      projects: 200,
      phone: '+91 76543 21098',
      email: 'amit@waterwise.com',
      description: 'Senior consultant with expertise in large-scale rainwater harvesting projects and regulatory compliance.',
      availability: 'Available in 2 weeks'
    }
  ];

  const handleExpertSelect = (expertId) => {
    setSelectedExpert(expertId);
    setShowContactForm(true);
  };

  const handleContactFormChange = (field, value) => {
    setContactForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitContact = () => {
    // Simulate form submission
    alert('Your request has been sent! The expert will contact you within their specified response time.');
    onComplete({ selectedExpert, contactForm, costData });
  };

  const selectedExpertData = experts.find(e => e.id === selectedExpert);

  return (
    <div className="min-h-screen bg-gray-50 pt-24" style={{ fontFamily: 'Inter, "Noto Sans", sans-serif' }}>
      <Header currentStep="expert-connection" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Step 6: Expert Connection</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Connect with certified builders and installers for your rainwater harvesting project
          </p>
        </div>

        {/* Summary Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Ready to Get Started?</h2>
                <p className="text-gray-700">
                  Connect with verified experts who can help you implement your rainwater harvesting system. 
                  All experts are certified and have been vetted for quality and reliability.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {!showContactForm ? (
          <div className="space-y-6">
            {/* Expert Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {experts.map((expert) => (
                <Card 
                  key={expert.id}
                  className="relative hover:shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => handleExpertSelect(expert.id)}
                >
                  {expert.verified && (
                    <div className="absolute -top-2 -right-2">
                      <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        Verified
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <CardTitle className="text-lg">{expert.name}</CardTitle>
                        <p className="text-sm text-gray-600">{expert.company}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{expert.rating}</span>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{expert.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{expert.experience} experience</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        <span>{expert.projects} projects completed</span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Specialties</h4>
                      <div className="flex flex-wrap gap-1">
                        {expert.specialties.map((specialty, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Price Range:</span>
                        <span className="font-medium">{expert.priceRange}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Response Time:</span>
                        <span className="font-medium text-green-600">{expert.responseTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Availability:</span>
                        <span className="font-medium text-blue-600">{expert.availability}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {expert.description}
                    </p>

                    <Button 
                      className="w-full bg-[#135bec] hover:bg-[#104ab8] text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExpertSelect(expert.id);
                      }}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Contact Expert
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Additional Information */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Why Choose Our Verified Experts?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="inline-flex p-3 bg-green-100 rounded-full mb-3">
                      <Shield className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Verified & Certified</h3>
                    <p className="text-sm text-gray-600">All experts are certified and background verified</p>
                  </div>
                  <div className="text-center">
                    <div className="inline-flex p-3 bg-blue-100 rounded-full mb-3">
                      <Award className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Quality Guaranteed</h3>
                    <p className="text-sm text-gray-600">Work quality backed by our satisfaction guarantee</p>
                  </div>
                  <div className="text-center">
                    <div className="inline-flex p-3 bg-purple-100 rounded-full mb-3">
                      <DollarSign className="h-6 w-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Competitive Pricing</h3>
                    <p className="text-sm text-gray-600">Get quotes from multiple experts for best prices</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-blue-600" />
                  Contact {selectedExpertData?.name}
                </CardTitle>
                <p className="text-gray-600">
                  Send a message to {selectedExpertData?.name} from {selectedExpertData?.company}
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                    <Input
                      value={contactForm.name}
                      onChange={(e) => handleContactFormChange('name', e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                    <Input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => handleContactFormChange('email', e.target.value)}
                      placeholder="your.email@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <Input
                      value={contactForm.phone}
                      onChange={(e) => handleContactFormChange('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date</label>
                    <Input
                      type="date"
                      value={contactForm.preferredDate}
                      onChange={(e) => handleContactFormChange('preferredDate', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Budget Range</label>
                  <Select value={contactForm.budget} onValueChange={(value) => handleContactFormChange('budget', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="under-50k">Under ₹50,000</SelectItem>
                      <SelectItem value="50k-1l">₹50,000 - ₹1,00,000</SelectItem>
                      <SelectItem value="1l-2l">₹1,00,000 - ₹2,00,000</SelectItem>
                      <SelectItem value="2l-5l">₹2,00,000 - ₹5,00,000</SelectItem>
                      <SelectItem value="above-5l">Above ₹5,00,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                  <Textarea
                    value={contactForm.message}
                    onChange={(e) => handleContactFormChange('message', e.target.value)}
                    placeholder="Tell the expert about your project requirements, timeline, and any specific questions you have..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1"
                  >
                    Back to Experts
                  </Button>
                  <Button
                    onClick={handleSubmitContact}
                    disabled={!contactForm.name || !contactForm.email || !contactForm.message}
                    className="flex-1 bg-[#135bec] hover:bg-[#104ab8] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation */}
        {!showContactForm && (
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={onBack}
              className="px-6 py-2"
            >
              Back to Cost Estimation
            </Button>
            <Button
              onClick={() => onComplete({ costData })}
              className="bg-[#135bec] hover:bg-[#104ab8] text-white px-6 py-2"
            >
              Complete Assessment
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpertConnection;
