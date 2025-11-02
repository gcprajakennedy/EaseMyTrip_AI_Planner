import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, MapPin, DollarSign, Download, Share2, AlertCircle, Heart, Phone } from 'lucide-react';
import { tripAPI } from '../lib/api';
import WeatherWidget from '../components/WeatherWidget';
import USPFeaturesBadge from '../components/USPFeaturesBadge';
import MCPServerStatus from '../components/MCPServerStatus';

const ItineraryPage = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrip();
  }, [tripId]);

  const loadTrip = async () => {
    try {
      const response = await tripAPI.get(tripId!);
      const tripData = response.data.trip;
      setTrip(tripData);
      
      // Debug logging
      console.log('🔍 Trip data loaded:', {
        hasEmergencyContacts: !!tripData.emergency_contacts,
        hasSafetyInfo: !!tripData.safety_info,
        safetyInfoCount: tripData.safety_info?.length || 0,
        safetyInfoTypes: tripData.safety_info?.map((s: any) => s.type) || [],
        hasWeatherForecast: !!tripData.weather_forecast,
        hasCulturalInsights: !!tripData.cultural_insights
      });
      
      // Log hospitals specifically
      const hospitalInfo = tripData.safety_info?.find((info: any) => info.type === 'health_facilities');
      if (hospitalInfo) {
        console.log('🏥 Hospital data found:', hospitalInfo.facilities?.length || 0, 'hospitals');
      } else {
        console.warn('⚠️ No hospital data in safety_info');
      }
    } catch (error: any) {
      toast.error('Failed to load trip');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    navigate(`/booking/${tripId}`);
  };

  const handleDownload = async () => {
    try {
      toast.loading('Preparing download...');
      const response = await fetch(`http://localhost:8000/api/v1/trips/${tripId}/download?format=txt`);
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `itinerary_${tripId}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('✅ Itinerary downloaded!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download itinerary');
    }
  };

  const handleShare = () => {
    // Copy link to clipboard
    const link = window.location.href;
    navigator.clipboard.writeText(link);
    toast.success('🔗 Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Trip Not Found</h2>
          <button
            onClick={() => navigate('/plan-trip')}
            className="bg-primary text-white px-6 py-2 rounded-lg"
          >
            Plan a New Trip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* USP Features Badge */}
          <USPFeaturesBadge />

          {/* Header */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
            <h1 className="text-3xl font-bold mb-4">{trip.title}</h1>
            <div className="flex flex-wrap gap-4 text-gray-600">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>{trip.destination?.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>{new Date(trip.start_date).toLocaleDateString()} - {new Date(trip.end_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>₹{trip.total_cost?.toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <button
                onClick={handleBookNow}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
              >
                Book Now
              </button>
              <button 
                onClick={handleDownload}
                className="border-2 border-blue-600 text-blue-600 px-6 py-3 rounded-lg flex items-center space-x-2 hover:bg-blue-50 transition-colors"
              >
                <Download className="h-5 w-5" />
                <span>Download</span>
              </button>
              <button 
                onClick={handleShare}
                className="border-2 border-gray-300 px-6 py-3 rounded-lg flex items-center space-x-2 hover:bg-gray-50 transition-colors"
              >
                <Share2 className="h-5 w-5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="space-y-6">
            {trip.itinerary?.map((day: any, index: number) => {
              const dayWeather = trip.weather_forecast?.[index];
              return (
                <div key={index} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold">
                        Day {day.day_number}: {day.title}
                      </h2>
                      {day.description && (
                        <p className="text-gray-600 mt-2">{day.description}</p>
                      )}
                    </div>
                    {dayWeather && (
                      <div className="ml-4">
                        <WeatherWidget weather={dayWeather} compact={true} />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                  {day.activities?.map((activity: any, actIndex: number) => (
                    <div key={actIndex} className="border-l-4 border-primary pl-4 py-2">
                      <h3 className="font-semibold text-lg">{activity.name}</h3>
                      <p className="text-gray-600">{activity.description}</p>
                      <div className="mt-2 text-sm text-gray-500">
                        <span>Duration: {activity.duration_minutes} mins</span>
                        <span className="ml-4">Cost: ₹{activity.cost}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {day.accommodation && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold">Accommodation</h4>
                    <p>{day.accommodation}</p>
                  </div>
                )}
              </div>
              );
            })}
          </div>

          {/* Cost Breakdown */}
          {trip.cost_breakdown && (
            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <h2 className="text-2xl font-bold mb-4">Cost Breakdown</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Accommodation</span>
                  <span>₹{trip.cost_breakdown.accommodation?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transport</span>
                  <span>₹{trip.cost_breakdown.transport?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Activities</span>
                  <span>₹{trip.cost_breakdown.activities?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Meals</span>
                  <span>₹{trip.cost_breakdown.meals?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                  <span>Total</span>
                  <span>₹{trip.cost_breakdown.total?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Clothing Suggestions - NEW USP FEATURE */}
          {trip.clothing_suggestions && (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg shadow-lg p-6 mt-6 border border-purple-200">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <span className="mr-2">👔</span> What to Pack
              </h2>
              {trip.clothing_suggestions.overall && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2 text-purple-900">Essentials</h3>
                    <ul className="space-y-1">
                      {trip.clothing_suggestions.overall.suggestions?.essentials?.map((item: string, idx: number) => (
                        <li key={idx} className="text-sm text-gray-700">• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2 text-purple-900">Accessories</h3>
                    <ul className="space-y-1">
                      {trip.clothing_suggestions.overall.suggestions?.accessories?.map((item: string, idx: number) => (
                        <li key={idx} className="text-sm text-gray-700">• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Emergency Contacts - NEW USP FEATURE */}
          {trip.emergency_contacts && (
            <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg shadow-lg p-6 mt-6 border border-red-200">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <Phone className="h-6 w-6 mr-2 text-red-600" />
                Emergency Contacts & Hospitals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Emergency Numbers */}
                {trip.emergency_contacts.emergency_numbers && (
                  <div>
                    <h3 className="font-semibold mb-3 text-red-900 flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      Emergency Numbers
                    </h3>
                    <div className="space-y-2">
                      <div className="text-sm bg-white/50 p-2 rounded">
                        <span className="font-medium">🚨 Police:</span> {trip.emergency_contacts.emergency_numbers.police}
                      </div>
                      <div className="text-sm bg-white/50 p-2 rounded">
                        <span className="font-medium">🚑 Ambulance:</span> {trip.emergency_contacts.emergency_numbers.ambulance}
                      </div>
                      <div className="text-sm bg-white/50 p-2 rounded">
                        <span className="font-medium">📞 Tourist Helpline:</span> {trip.emergency_contacts.emergency_numbers.tourist_helpline}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Hospitals - Show from safety_info */}
              {trip.safety_info && trip.safety_info.find((info: any) => info.type === 'health_facilities') && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3 text-red-900 flex items-center">
                    <span className="mr-2">🏥</span>
                    Nearby Hospitals
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {trip.safety_info.find((info: any) => info.type === 'health_facilities').facilities?.map((hospital: any, idx: number) => (
                      <div key={idx} className="bg-white/60 rounded-lg p-4 border border-red-200">
                        <h4 className="font-semibold text-sm mb-1 text-red-900">
                          {hospital.name}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2">{hospital.type}</p>
                        {hospital.emergency_services && (
                          <span className="inline-block text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full mb-2">
                            24x7 Emergency
                          </span>
                        )}
                        <div className="text-xs text-gray-700 space-y-1">
                          <div>📞 {hospital.phone}</div>
                          <div>📍 {hospital.distance_km} km away</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cultural Insights - NEW USP FEATURE */}
          {trip.cultural_insights && (
            <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg shadow-lg p-6 mt-6 border border-amber-200">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <Heart className="h-6 w-6 mr-2 text-amber-600" />
                Local Culture & Tips
              </h2>
              
              {/* Dos and Don'ts */}
              {trip.cultural_insights.dos_and_donts && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-semibold mb-3 text-green-800 text-lg">✅ Do's</h3>
                    <ul className="space-y-2">
                      {trip.cultural_insights.dos_and_donts.dos?.slice(0, 4).map((item: string, idx: number) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start">
                          <span className="mr-2">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-3 text-red-800 text-lg">❌ Don'ts</h3>
                    <ul className="space-y-2">
                      {trip.cultural_insights.dos_and_donts.donts?.slice(0, 4).map((item: string, idx: number) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start">
                          <span className="mr-2">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Hidden Gems */}
              {trip.cultural_insights.hidden_gems && trip.cultural_insights.hidden_gems.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 text-amber-900 text-lg">💎 Hidden Gems</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {trip.cultural_insights.hidden_gems.map((gem: any, idx: number) => (
                      <div key={idx} className="bg-white/60 rounded-lg p-4 border border-amber-200">
                        <h4 className="font-semibold text-sm mb-1">{gem.name}</h4>
                        <p className="text-xs text-gray-600 mb-2">{gem.description}</p>
                        {gem.tip && (
                          <p className="text-xs text-amber-700 italic">💡 {gem.tip}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Safety Information - NEW USP FEATURE */}
          {trip.safety_info && trip.safety_info.length > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg shadow-lg p-6 mt-6 border border-blue-200">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <AlertCircle className="h-6 w-6 mr-2 text-blue-600" />
                Safety Tips
              </h2>
              <div className="space-y-4">
                {trip.safety_info.map((info: any, idx: number) => (
                  <div key={idx} className="bg-white/60 rounded-lg p-4 border border-blue-200">
                    <h3 className="font-semibold text-blue-900">{info.title}</h3>
                    <p className="text-sm text-gray-700 mt-1">{info.message}</p>
                    {info.tips && (
                      <ul className="mt-2 space-y-1">
                        {info.tips.slice(0, 3).map((tip: string, tipIdx: number) => (
                          <li key={tipIdx} className="text-xs text-gray-600">• {tip}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MCP Server Status Widget */}
      <MCPServerStatus />
    </div>
  );
};

export default ItineraryPage;
