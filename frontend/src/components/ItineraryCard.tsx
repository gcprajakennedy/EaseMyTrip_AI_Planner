import { Calendar, Clock, MapPin } from 'lucide-react';

interface ItineraryDay {
  day: number;
  date?: string;
  activities: Array<{
    time?: string;
    title: string;
    description?: string;
    location?: string;
  }>;
}

interface ItineraryCardProps {
  itinerary: ItineraryDay;
}

const ItineraryCard = ({ itinerary }: ItineraryCardProps) => {
  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white hover:shadow-lg transition-shadow">
      {/* Day Header */}
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full">
          <Calendar className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Day {itinerary.day}</h3>
          {itinerary.date && (
            <p className="text-sm text-gray-600">{itinerary.date}</p>
          )}
        </div>
      </div>

      {/* Activities */}
      <div className="space-y-4">
        {itinerary.activities.map((activity, idx) => (
          <div key={idx} className="flex gap-3 group">
            {/* Timeline */}
            <div className="flex flex-col items-center">
              <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full group-hover:bg-purple-200 transition-colors">
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              {idx < itinerary.activities.length - 1 && (
                <div className="w-px h-full bg-gray-200 my-1"></div>
              )}
            </div>

            {/* Activity Details */}
            <div className="flex-1 pb-4">
              {activity.time && (
                <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                  {activity.time}
                </span>
              )}
              <h4 className="font-semibold text-gray-900 mt-1">{activity.title}</h4>
              {activity.description && (
                <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
              )}
              {activity.location && (
                <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4" />
                  <span>{activity.location}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItineraryCard;
