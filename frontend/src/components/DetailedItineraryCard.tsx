import { Calendar, Clock, MapPin, Coffee, UtensilsCrossed, Camera, Sparkles, Sun, Moon, Sunset } from 'lucide-react';

interface Activity {
  time?: string;
  title: string;
  description?: string;
  location?: string;
  type?: 'morning' | 'afternoon' | 'evening' | 'night' | 'meal' | 'activity';
}

interface DayItinerary {
  day: number;
  date?: string;
  title: string;
  activities: Activity[];
  summary?: string;
}

interface DetailedItineraryCardProps {
  itinerary: DayItinerary;
}

const DetailedItineraryCard = ({ itinerary }: DetailedItineraryCardProps) => {
  const getTimeIcon = (time?: string, type?: string) => {
    if (type === 'meal') return <UtensilsCrossed className="w-5 h-5" />;
    if (type === 'activity') return <Camera className="w-5 h-5" />;
    
    if (time) {
      const hour = parseInt(time.split(':')[0]);
      if (hour < 12) return <Sun className="w-5 h-5" />;
      if (hour < 17) return <Sunset className="w-5 h-5" />;
      return <Moon className="w-5 h-5" />;
    }
    return <Clock className="w-5 h-5" />;
  };

  const getActivityColor = (type?: string, index?: number) => {
    const colors = {
      morning: 'from-yellow-400 to-orange-400',
      afternoon: 'from-orange-400 to-red-400',
      evening: 'from-purple-400 to-pink-400',
      night: 'from-indigo-500 to-purple-600',
      meal: 'from-green-400 to-emerald-500',
      activity: 'from-blue-400 to-cyan-500'
    };
    
    if (type && colors[type as keyof typeof colors]) {
      return colors[type as keyof typeof colors];
    }
    
    // Default rainbow colors based on index
    const defaultColors = [
      'from-blue-400 to-blue-600',
      'from-purple-400 to-purple-600',
      'from-pink-400 to-pink-600',
      'from-green-400 to-green-600',
      'from-yellow-400 to-yellow-600',
      'from-red-400 to-red-600'
    ];
    
    return defaultColors[(index || 0) % defaultColors.length];
  };

  const getDayGradient = () => {
    const gradients = [
      'from-blue-500 via-purple-500 to-pink-500',
      'from-green-500 via-teal-500 to-blue-500',
      'from-orange-500 via-red-500 to-pink-500',
      'from-purple-500 via-indigo-500 to-blue-500',
      'from-yellow-500 via-orange-500 to-red-500',
      'from-teal-500 via-green-500 to-lime-500'
    ];
    return gradients[(itinerary.day - 1) % gradients.length];
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-gray-100">
      {/* Day Header - Colorful Gradient */}
      <div className={`bg-gradient-to-r ${getDayGradient()} p-6 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Day {itinerary.day}</h2>
              {itinerary.date && (
                <p className="text-white/90 text-sm mt-1">{itinerary.date}</p>
              )}
            </div>
          </div>
          <Sparkles className="w-8 h-8 opacity-80" />
        </div>
        {itinerary.title && (
          <h3 className="text-xl font-semibold mt-3 text-white/95">{itinerary.title}</h3>
        )}
      </div>

      {/* Activities Timeline */}
      <div className="p-6">
        {itinerary.summary && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
            <p className="text-gray-700 text-sm leading-relaxed">{itinerary.summary}</p>
          </div>
        )}

        <div className="space-y-4">
          {itinerary.activities.map((activity, index) => (
            <div key={index} className="relative">
              {/* Connector Line */}
              {index !== itinerary.activities.length - 1 && (
                <div className="absolute left-6 top-14 bottom-0 w-0.5 bg-gradient-to-b from-gray-300 to-transparent"></div>
              )}
              
              {/* Activity Card */}
              <div className="flex gap-4">
                {/* Time Badge */}
                <div className={`flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br ${getActivityColor(activity.type, index)} flex items-center justify-center text-white shadow-lg`}>
                  {getTimeIcon(activity.time, activity.type)}
                </div>

                {/* Activity Content */}
                <div className="flex-1 bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  {activity.time && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      <Clock className="w-4 h-4" />
                      <span className="font-semibold">{activity.time}</span>
                    </div>
                  )}
                  
                  <h4 className="font-bold text-gray-900 text-lg mb-2">{activity.title}</h4>
                  
                  {activity.description && (
                    <p className="text-gray-700 text-sm mb-3 leading-relaxed">{activity.description}</p>
                  )}
                  
                  {activity.location && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-200 inline-flex">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span>{activity.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - Day Stats */}
      <div className="border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span className="font-medium">{itinerary.activities.length} Activities Planned</span>
          </div>
          <div className="text-gray-500">
            Full day itinerary
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedItineraryCard;
