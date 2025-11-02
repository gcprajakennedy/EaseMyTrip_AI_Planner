import { useState } from 'react';
import { Calendar, DollarSign, Users, MapPin, Sparkles, Plane, Building2, CalendarDays, Search, Edit, Check, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import FlightCard from '../components/FlightCard';
import HotelCard from '../components/HotelCard';
import DetailedItineraryCard from '../components/DetailedItineraryCard';
import ProgressStepper from '../components/ProgressStepper';
import TripSummarySidebar from '../components/TripSummarySidebar';
import TravelEssentialsCards from '../components/TravelEssentialsCards';

interface TripInputs {
  source: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: string;
  interests: string[];
  travelers: number;
  preferences: string;
}

interface TripResults {
  flights: any[];
  hotels: any[];
  itinerary: any[];
  summary: string;
  weather?: any;
}

const TravelPlannerDashboard = () => {
  const [step, setStep] = useState<'input' | 'results' | 'confirmed'>('input');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentProgressStep, setCurrentProgressStep] = useState(1);
  
  const [inputs, setInputs] = useState<TripInputs>({
    source: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: 'mid-range',
    interests: [],
    travelers: 2,
    preferences: ''
  });

  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  const [results, setResults] = useState<TripResults>({
    flights: [],
    hotels: [],
    itinerary: [],
    summary: '',
    weather: null
  });

  const [travelEssentials, setTravelEssentials] = useState<any>(null);

  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'itinerary' | 'essentials'>('flights');

  // Progress steps for booking flow
  const progressSteps = [
    { id: 1, label: 'Plan Trip', icon: '📋' },
    { id: 2, label: 'Select Flights', icon: '✈️' },
    { id: 3, label: 'Choose Hotel', icon: '🏨' },
    { id: 4, label: 'Confirm Booking', icon: '✅' }
  ];

  const interestOptions = [
    { id: 'adventure', label: 'Adventure', icon: '🏔️' },
    { id: 'culture', label: 'Culture', icon: '🏛️' },
    { id: 'food', label: 'Food & Dining', icon: '🍽️' },
    { id: 'beach', label: 'Beach', icon: '🏖️' },
    { id: 'nature', label: 'Nature', icon: '🌳' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️' },
    { id: 'nightlife', label: 'Nightlife', icon: '🎭' },
    { id: 'relaxation', label: 'Relaxation', icon: '🧘' }
  ];

  const budgetOptions = [
    { id: 'budget', label: 'Budget', desc: 'Under ₹40,000', icon: '💰' },
    { id: 'mid-range', label: 'Mid-Range', desc: '₹40,000 - ₹1,60,000', icon: '💳' },
    { id: 'luxury', label: 'Luxury', desc: '₹1,60,000+', icon: '💎' }
  ];

  const toggleInterest = (interest: string) => {
    setInputs(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  // Flight selection handler with guidance
  const handleFlightSelect = (flight: any) => {
    setSelectedFlight(flight);
    setCurrentProgressStep(3); // Move to "Choose Hotel"
    
    // Show clear guidance
    toast.success(
      <div>
        <div className="font-bold">✈️ Flight Selected!</div>
        <div className="text-sm mt-1">{flight.flight_number} - {currency}{flight.price_in_usd?.toLocaleString('en-IN')}</div>
        <div className="text-xs mt-2 opacity-75">→ Now switching to Hotels tab...</div>
      </div>,
      {
        duration: 4000,
        icon: '✈️'
      }
    );
    
    // Smooth transition to hotels with delay for user to see
    setTimeout(() => {
      setActiveTab('hotels');
      // Show instruction after tab switch
      setTimeout(() => {
        toast(
          <div>
            <div className="font-bold">🏨 Step 2: Select Your Hotel</div>
            <div className="text-sm mt-1">Choose from the options below to continue</div>
          </div>,
          { duration: 5000, icon: '📌' }
        );
      }, 500);
    }, 1500);
  };

  // Hotel selection handler with guidance
  const handleHotelSelect = (hotel: any) => {
    setSelectedHotel(hotel);
    setCurrentProgressStep(4);
    
    // Show clear confirmation guidance
    toast.success(
      <div>
        <div className="font-bold">🏨 Hotel Selected!</div>
        <div className="text-sm mt-1">{hotel.name} - {currency}{hotel.price_per_night?.toLocaleString('en-IN')}/night</div>
        <div className="text-xs mt-2 opacity-75">→ Review your booking in the sidebar</div>
      </div>,
      {
        duration: 4000,
        icon: '🏨'
      }
    );
    
    // Show final instruction after delay
    setTimeout(() => {
      toast(
        <div>
          <div className="font-bold">✅ Ready to Confirm!</div>
          <div className="text-sm mt-1">Review your selections and click "Confirm Booking" button</div>
        </div>,
        { duration: 6000, icon: '📌' }
      );
    }, 2000);
  };

  // Detect currency based on source/destination
  const detectCurrency = (source: string, destination: string) => {
    const indiaKeywords = ['india', 'delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata', 'hyderabad', 'pune', 'ahmedabad', 'jaipur'];
    const sourceText = source.toLowerCase();
    const destText = destination.toLowerCase();
    
    // If either source or destination is in India, use INR
    const isIndianTrip = indiaKeywords.some(keyword => 
      sourceText.includes(keyword) || destText.includes(keyword)
    );
    
    return isIndianTrip ? 'INR' : 'USD';
  };

  // Convert USD to INR for display (backend always returns USD)
  const convertPrice = (usdPrice: number, targetCurrency: string) => {
    if (targetCurrency === 'INR') {
      return Math.round(usdPrice * 83); // 1 USD ≈ 83 INR
    }
    return usdPrice;
  };

  const generateTrip = async () => {
    if (!inputs.source || !inputs.destination || !inputs.startDate || !inputs.endDate) {
      toast.error('Please fill in source, destination and dates');
      return;
    }

    setLoading(true);
    
    try {
      // Detect currency
      const detectedCurrency = detectCurrency(inputs.source, inputs.destination);
      setCurrency(detectedCurrency);

      // Build comprehensive prompt
      const daysDiff = Math.ceil((new Date(inputs.endDate).getTime() - new Date(inputs.startDate).getTime()) / (1000 * 3600 * 24));
      
      // Explicit structured prompt to trigger all sub-agents (flight, hotel, itinerary)
      const prompt = `I need help planning a complete trip:

Trip Details:
- From: ${inputs.source}
- To: ${inputs.destination}
- Start Date: ${inputs.startDate}
- End Date: ${inputs.endDate}
- Duration: ${daysDiff} days
- Number of Travelers: ${inputs.travelers}
- Budget: ${inputs.budget}

Please help me with:
1. Flight options from ${inputs.source} to ${inputs.destination}
2. Hotel accommodation in ${inputs.destination}
3. A complete itinerary for ${daysDiff} days

Please coordinate with all necessary agents (flight agent, hotel agent, itinerary agent) to provide comprehensive travel recommendations.`;

      const response = await api.post('/api/v1/reasoning/query', {
        prompt,
        session_id: sessionId || null
      });

      if (response.data.session_id && !sessionId) {
        setSessionId(response.data.session_id);
      }

      let flightsData = response.data.flights || [];
      let hotelsData = response.data.hotels || [];
      const itineraryData = response.data.itinerary || [];
      
      // Backend now sends INR prices directly - no conversion needed
      // Just map the data to use consistent field names
      flightsData = flightsData.map((flight: any) => ({
        ...flight,
        // Backend sends 'price' field, map it to 'price_in_usd' for compatibility
        price_in_usd: flight.price || flight.price_in_usd || 0
      }));
      
      hotelsData = hotelsData.map((hotel: any) => ({
        ...hotel,
        // Prices are already in INR from backend - no conversion
        price_per_night: hotel.price_per_night || 0
      }));
      
      // Debug logging
      console.log('🔍 Backend Response:', {
        flights: flightsData.length,
        hotels: hotelsData.length,
        itinerary: itineraryData.length,
        currency: detectedCurrency,
        conversionApplied: 'None - Backend sends INR directly'
      });
      
      if (flightsData.length > 0) {
        console.log('✈️  Sample flight (after conversion):', flightsData[0]);
        console.log('💰 Price conversion:', {
          original_usd: response.data.flights[0]?.price_in_usd,
          converted: flightsData[0].price_in_usd,
          currency: detectedCurrency
        });
      }
      if (hotelsData.length > 0) {
        console.log('🏨 Sample hotel (after conversion):', hotelsData[0]);
      }
      
      setResults({
        flights: flightsData,
        hotels: hotelsData,
        itinerary: itineraryData,
        summary: response.data.response || '',
        weather: response.data.weather || null
      });

      // Fetch travel essentials (clothing, packing, cultural insights, safety, budget)
      try {
        const budgetValue = inputs.budget === 'budget' ? 30000 : inputs.budget === 'mid-range' ? 60000 : 100000;
        const essentialsResponse = await api.post('/api/v1/travel-essentials', {
          destination: inputs.destination,
          start_date: inputs.startDate,
          end_date: inputs.endDate,
          budget: budgetValue,
          spent: 0,
          weather: response.data.weather || {}
        });
        setTravelEssentials(essentialsResponse.data);
      } catch (error) {
        console.error('Error fetching travel essentials:', error);
      }

      setStep('results');
      setActiveTab('flights');
      setCurrentProgressStep(2); // Move to "Select Flights" step
      
      // Show success with data summary
      toast.success(`Trip plan generated! ${flightsData.length} flights found`, {
        duration: 3000
      });
      
      // Provide additional guidance based on what data is available
      setTimeout(() => {
        if (hotelsData.length === 0) {
          toast('ℹ️ Hotel options are being prepared...', {
            duration: 3000
          });
        }
      }, 1500);
    } catch (error: any) {
      console.error('Error generating trip:', error);
      toast.error('Failed to generate trip plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const modifySelection = async (type: 'flight' | 'hotel') => {
    setLoading(true);
    
    try {
      const prompt = type === 'flight' 
        ? `Show me alternative flight options for ${inputs.destination}`
        : `Show me alternative hotel options in ${inputs.destination}`;

      const response = await api.post('/api/v1/reasoning/query', {
        prompt,
        session_id: sessionId
      });

      if (type === 'flight' && response.data.flights) {
        setResults(prev => ({ ...prev, flights: response.data.flights }));
        setActiveTab('flights');
      } else if (type === 'hotel' && response.data.hotels) {
        setResults(prev => ({ ...prev, hotels: response.data.hotels }));
        setActiveTab('hotels');
      }

      toast.success(`Alternative ${type}s loaded!`);
    } catch (error) {
      toast.error(`Failed to load alternatives`);
    } finally {
      setLoading(false);
    }
  };

  const downloadItinerary = async () => {
    try {
      const tripData = {
        trip_data: {
          source: inputs.source,
          destination: inputs.destination,
          start_date: inputs.startDate,
          end_date: inputs.endDate,
          travelers: inputs.travelers,
          flight: selectedFlight,
          hotel: selectedHotel,
          itinerary: results.itinerary
        }
      };

      const response = await api.post('/api/v1/download-itinerary', tripData, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `itinerary_${inputs.destination.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('📄 Itinerary downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download itinerary');
    }
  };

  const confirmBooking = () => {
    if (!selectedFlight || !selectedHotel) {
      toast.error('Please select both flight and hotel');
      return;
    }
    
    // Frontend-only confirmation (no backend call to avoid triggering booking_agent)
    setLoading(true);
    
    // Simulate processing
    setTimeout(() => {
      toast.success(`🎉 Booking confirmed! Your complete itinerary is ready!`, {
        duration: 3000,
        icon: '✈️'
      });
      
      // Switch to confirmed view with itinerary
      setTimeout(() => {
        setStep('confirmed');
        setLoading(false);
      }, 1500);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* AI Loading Screen */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-md mx-4">
            <div className="text-center">
              {/* Animated AI Brain */}
              <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full opacity-20 animate-ping"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full opacity-40 animate-pulse"></div>
                <div className="relative w-24 h-24 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-xl">
                  <Sparkles className="w-12 h-12 text-white animate-spin" style={{ animationDuration: '3s' }} />
                </div>
              </div>

              {/* Loading Text */}
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                AI is Planning Your Trip
              </h3>
              <p className="text-gray-600 mb-6">
                Our multi-agent system is analyzing your preferences...
              </p>

              {/* Loading Steps */}
              <div className="space-y-3 text-left">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span>Processing your travel details</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0 animate-pulse">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span>Searching flights & hotels</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0"></div>
                  <span>Creating personalized itinerary</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2.5 rounded-xl shadow-md">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  EasyMyTrip AI
                </h1>
                <p className="text-xs text-gray-600">Smart Travel Planning Made Easy</p>
              </div>
            </div>
            {step === 'results' && (
              <button
                onClick={() => setStep('input')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span className="text-sm font-medium">New Trip</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {step === 'input' ? (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Plan Your Perfect Trip</h2>
              <p className="text-gray-600">Fill in your preferences and let AI create your dream itinerary</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
              {/* Source & Destination */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 text-green-600" />
                    Source City
                  </label>
                  <input
                    type="text"
                    value={inputs.source}
                    onChange={(e) => setInputs({ ...inputs, source: e.target.value })}
                    placeholder="e.g., Mumbai, Delhi, Bangalore"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    Destination City
                  </label>
                  <input
                    type="text"
                    value={inputs.destination}
                    onChange={(e) => setInputs({ ...inputs, destination: e.target.value })}
                    placeholder="e.g., Paris, Tokyo, New York"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={inputs.startDate}
                    onChange={(e) => setInputs({ ...inputs, startDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={inputs.endDate}
                    onChange={(e) => setInputs({ ...inputs, endDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  Budget Range (₹ INR)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {budgetOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setInputs({ ...inputs, budget: option.id })}
                      className={`
                        p-4 rounded-lg border-2 transition-all text-left
                        ${inputs.budget === option.id
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                        }
                      `}
                    >
                      <div className="text-2xl mb-1">{option.icon}</div>
                      <div className="font-semibold text-gray-900">{option.label}</div>
                      <div className="text-xs text-gray-600">{option.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Travelers */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Users className="w-4 h-4 text-purple-600" />
                  Number of Travelers
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setInputs({ ...inputs, travelers: Math.max(1, inputs.travelers - 1) })}
                    className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="text-2xl font-bold text-gray-900 w-12 text-center">{inputs.travelers}</span>
                  <button
                    onClick={() => setInputs({ ...inputs, travelers: inputs.travelers + 1 })}
                    className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Interests (Select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {interestOptions.map((interest) => (
                    <button
                      key={interest.id}
                      onClick={() => toggleInterest(interest.id)}
                      className={`
                        p-3 rounded-lg border-2 transition-all text-center
                        ${inputs.interests.includes(interest.id)
                          ? 'border-purple-500 bg-purple-50 shadow-md'
                          : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
                        }
                      `}
                    >
                      <div className="text-xl mb-1">{interest.icon}</div>
                      <div className="text-xs font-medium text-gray-700">{interest.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Additional Preferences */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  Additional Preferences (Optional)
                </label>
                <textarea
                  value={inputs.preferences}
                  onChange={(e) => setInputs({ ...inputs, preferences: e.target.value })}
                  placeholder="e.g., Need wheelchair accessibility, prefer vegetarian restaurants, want early morning activities..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Generate Button */}
              <button
                onClick={generateTrip}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Your Perfect Trip...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Generate Trip Plan
                  </>
                )}
              </button>
            </div>
          </div>
        ) : step === 'results' ? (
          <div>
            {/* Progress Stepper */}
            <ProgressStepper currentStep={currentProgressStep} steps={progressSteps} />

            {/* Main Content Grid with Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {/* Left/Center Content - Tabs and Cards */}
              <div className="lg:col-span-2 space-y-6">
                {/* Summary Card - Hidden to show only cards */}
                {/* Plain text summary is intentionally hidden - showing only visual cards */}

                {/* Tabs */}
                <div className="bg-white rounded-3xl shadow-elevation-2 overflow-hidden border border-gray-100">
              {/* Tab Headers */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('flights')}
                  className={`
                    flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2
                    ${activeTab === 'flights'
                      ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <Plane className="w-5 h-5" />
                  Flights {results.flights.length > 0 && `(${results.flights.length})`}
                </button>
                <button
                  onClick={() => setActiveTab('hotels')}
                  className={`
                    flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2
                    ${activeTab === 'hotels'
                      ? 'bg-purple-50 text-purple-600 border-b-2 border-purple-600'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <Building2 className="w-5 h-5" />
                  Hotels {results.hotels.length > 0 && `(${results.hotels.length})`}
                </button>
                <button
                  onClick={() => setActiveTab('itinerary')}
                  className={`
                    flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2
                    ${activeTab === 'itinerary'
                      ? 'bg-green-50 text-green-600 border-b-2 border-green-600'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <CalendarDays className="w-5 h-5" />
                  Itinerary {results.itinerary.length > 0 && `(${results.itinerary.length} days)`}
                </button>
                <button
                  onClick={() => setActiveTab('essentials')}
                  className={`
                    flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2
                    ${activeTab === 'essentials'
                      ? 'bg-orange-50 text-orange-600 border-b-2 border-orange-600'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <Sparkles className="w-5 h-5" />
                  Travel Essentials ✨
                </button>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'flights' && (
                  <div className="space-y-4">
                    {results.flights.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-900">Select Your Flight</h4>
                          <button
                            onClick={() => modifySelection('flight')}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                          >
                            <Search className="w-4 h-4" />
                            Show More Options
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {results.flights.map((flight, idx) => (
                            <FlightCard
                              key={idx}
                              flight={flight}
                              onSelect={handleFlightSelect}
                              selected={selectedFlight?.flight_number === flight.flight_number}
                              currency={currency}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <Plane className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p>No flights available yet. Try generating a new trip.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'hotels' && (
                  <div className="space-y-4">
                    {results.hotels.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-900">Select Your Hotel</h4>
                          <button
                            onClick={() => modifySelection('hotel')}
                            className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
                          >
                            <Search className="w-4 h-4" />
                            Show More Options
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {results.hotels.map((hotel, idx) => (
                            <HotelCard
                              key={idx}
                              hotel={hotel}
                              onSelect={handleHotelSelect}
                              selected={selectedHotel?.name === hotel.name}
                              currency={currency}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p className="font-semibold mb-2">Hotel recommendations are being generated</p>
                        <p className="text-sm">Our AI agents are finding the best accommodations for you.</p>
                        <p className="text-sm mt-2">This may take a few moments...</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'itinerary' && (
                  <div className="space-y-4">
                    {results.itinerary.length > 0 ? (
                      <>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">Your Day-by-Day Itinerary</h4>
                        {results.itinerary.map((day, idx) => (
                          <DetailedItineraryCard key={idx} itinerary={day} />
                        ))}
                      </>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <CalendarDays className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p>No itinerary available yet. Try generating a new trip.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'essentials' && (
                  <div>
                    {travelEssentials ? (
                      <TravelEssentialsCards essentials={travelEssentials} />
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <Sparkles className="w-12 h-12 mx-auto mb-3 text-gray-400 animate-pulse" />
                        <p>Loading travel essentials...</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
              </div>

              {/* Right Sidebar - Trip Summary */}
              <div className="lg:col-span-1">
                <TripSummarySidebar
                  inputs={inputs}
                  selectedFlight={selectedFlight}
                  selectedHotel={selectedHotel}
                  currency={currency}
                  onConfirmBooking={confirmBooking}
                />
              </div>
            </div>

            {/* Mobile Booking Summary Fallback (Hidden on desktop) */}
            <div className="lg:hidden mt-6">
            {(selectedFlight || selectedHotel) && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Booking Summary</h3>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                    Prices in {currency}
                  </span>
                </div>

                {/* Progress indicator */}
                {(!selectedFlight || !selectedHotel) && (
                  <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800 font-medium flex items-center gap-2">
                      <span className="text-lg">⚠️</span>
                      Please select both flight and hotel to proceed with booking
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Flight Selection */}
                  {selectedFlight ? (
                    <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-300 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-blue-600 rounded-full">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold text-blue-900">Flight Selected</span>
                      </div>
                      <p className="text-sm text-blue-700 font-medium">{selectedFlight.flight_number}</p>
                      <p className="text-sm text-blue-600">{selectedFlight.airlines.join(', ')}</p>
                      <div className="mt-3 pt-3 border-t border-blue-200">
                        <p className="text-xs text-blue-600 mb-1">Total Price</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {currency === 'INR' ? '₹' : '$'}{selectedFlight.price_in_usd}
                        </p>
                        <p className="text-xs text-blue-600">for {inputs.travelers} traveler{inputs.travelers > 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <div className="flex flex-col items-center justify-center h-full text-center py-4">
                        <Plane className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-600 mb-1">No Flight Selected</p>
                        <p className="text-xs text-gray-500">Go to Flights tab to select</p>
                      </div>
                    </div>
                  )}

                  {/* Hotel Selection */}
                  {selectedHotel ? (
                    <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-300 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-purple-600 rounded-full">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold text-purple-900">Hotel Selected</span>
                      </div>
                      <p className="text-sm text-purple-700 font-medium">{selectedHotel.name}</p>
                      {selectedHotel.location && (
                        <p className="text-xs text-purple-600 mt-1">{selectedHotel.location}</p>
                      )}
                      {selectedHotel.price_per_night && (
                        <div className="mt-3 pt-3 border-t border-purple-200">
                          <p className="text-xs text-purple-600 mb-1">Price per Night</p>
                          <p className="text-2xl font-bold text-purple-900">
                            {currency === 'INR' ? '₹' : '$'}{selectedHotel.price_per_night}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <div className="flex flex-col items-center justify-center h-full text-center py-4">
                        <Building2 className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-600 mb-1">No Hotel Selected</p>
                        <p className="text-xs text-gray-500">Go to Hotels tab to select</p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={confirmBooking}
                  disabled={!selectedFlight || !selectedHotel}
                  className={`
                    w-full py-4 rounded-xl font-semibold text-lg transition-all shadow-lg flex items-center justify-center gap-2
                    ${!selectedFlight || !selectedHotel
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 hover:shadow-xl'
                    }
                  `}
                >
                  <Check className="w-5 h-5" />
                  {!selectedFlight || !selectedHotel 
                    ? 'Select Flight & Hotel to Continue' 
                    : 'Confirm Booking'
                  }
                </button>
              </div>
            )}
            </div>
          </div>
        ) : step === 'confirmed' ? (
          <div className="max-w-6xl mx-auto">
            {/* Success Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">🎉 Booking Confirmed!</h2>
              <p className="text-xl text-gray-600">Your trip is all set. Here's your complete itinerary.</p>
            </div>

            {/* Booking Summary Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span>📋</span> Trip Summary
              </h3>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Trip Details */}
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Destination</div>
                    <div className="font-semibold text-lg">{inputs.source} → {inputs.destination}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Travel Dates</div>
                    <div className="font-semibold">{inputs.startDate} to {inputs.endDate}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Travelers</div>
                    <div className="font-semibold">{inputs.travelers} {inputs.travelers === 1 ? 'person' : 'people'}</div>
                  </div>
                </div>

                {/* Selected Flight & Hotel */}
                <div className="space-y-4">
                  {selectedFlight && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm text-blue-600 font-semibold mb-2">✈️ Flight</div>
                      <div className="font-semibold">{selectedFlight.airlines.join(', ')} {selectedFlight.flight_number}</div>
                      <div className="text-sm text-gray-600">{selectedFlight.departure.city_name} → {selectedFlight.arrival.city_name}</div>
                      <div className="text-lg font-bold text-blue-600 mt-2">{currency}{selectedFlight.price_in_usd?.toLocaleString('en-IN')}</div>
                    </div>
                  )}
                  {selectedHotel && (
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-sm text-purple-600 font-semibold mb-2">🏨 Hotel</div>
                      <div className="font-semibold">{selectedHotel.name}</div>
                      <div className="text-sm text-gray-600">{selectedHotel.location || inputs.destination}</div>
                      <div className="text-lg font-bold text-purple-600 mt-2">{currency}{selectedHotel.price_per_night?.toLocaleString('en-IN')}/night</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Total Price */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-semibold">Total Trip Cost:</span>
                  <span className="text-3xl font-bold text-green-600">
                    {currency}{((selectedFlight?.price_in_usd || 0) + 
                      ((selectedHotel?.price_per_night || 0) * 
                      Math.ceil((new Date(inputs.endDate).getTime() - new Date(inputs.startDate).getTime()) / (1000 * 3600 * 24))))
                      .toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Complete Itinerary */}
            {results.itinerary && Array.isArray(results.itinerary) && results.itinerary.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold flex items-center gap-2">
                    <span>📅</span> Your Complete Itinerary
                  </h3>
                  <button
                    onClick={downloadItinerary}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                  >
                    <Download className="w-5 h-5" />
                    Download PDF
                  </button>
                </div>
                <div className="space-y-6">
                  {results.itinerary.map((day: any, index: number) => (
                    <DetailedItineraryCard key={index} itinerary={day} />
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setStep('input');
                  setSelectedFlight(null);
                  setSelectedHotel(null);
                  setCurrentProgressStep(1);
                }}
                className="px-8 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
              >
                Plan Another Trip
              </button>
              <button
                onClick={() => {
                  toast.success('📧 Confirmation email sent!', { duration: 3000 });
                }}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-colors shadow-lg"
              >
                Email Itinerary
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default TravelPlannerDashboard;
