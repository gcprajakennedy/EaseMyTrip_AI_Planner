import { MapPin, Calendar, Users, DollarSign, Plane, Check } from 'lucide-react';

interface TripSummarySidebarProps {
  inputs: {
    source: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: string;
    travelers: number;
    interests: string[];
  };
  selectedFlight?: any;
  selectedHotel?: any;
  currency: 'INR' | 'USD';
  onConfirmBooking?: () => void;
}

const TripSummarySidebar = ({ 
  inputs, 
  selectedFlight, 
  selectedHotel, 
  currency,
  onConfirmBooking 
}: TripSummarySidebarProps) => {
  const currencySymbol = currency === 'INR' ? '₹' : '$';
  
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatPrice = (price: number) => {
    if (!price || isNaN(price)) return '0';
    return Math.round(price).toLocaleString('en-IN');
  };

  const getDays = () => {
    if (!inputs.startDate || !inputs.endDate) return 0;
    const diff = new Date(inputs.endDate).getTime() - new Date(inputs.startDate).getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const getTotalCost = () => {
    let total = 0;
    if (selectedFlight) total += selectedFlight.price_in_usd || 0;
    if (selectedHotel && selectedHotel.price_per_night) {
      total += selectedHotel.price_per_night * getDays();
    }
    return total;
  };

  return (
    <div className="bg-white rounded-3xl shadow-elevation-3 p-6 sticky top-24 space-y-6 border border-gray-100">
      {/* Header */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Your Trip Summary</h3>
        <p className="text-sm text-gray-600">Review your selections</p>
      </div>

      {/* Trip Details */}
      <div className="space-y-4">
        {/* Route */}
        <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
          <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-600 mb-1">Route</p>
            <p className="font-semibold text-gray-900 truncate">{inputs.source || 'Source'}</p>
            <div className="flex items-center gap-1 my-1">
              <div className="h-px flex-1 bg-gray-300"></div>
              <Plane className="w-3 h-3 text-gray-400" />
              <div className="h-px flex-1 bg-gray-300"></div>
            </div>
            <p className="font-semibold text-gray-900 truncate">{inputs.destination || 'Destination'}</p>
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
          <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-600 mb-1">Travel Dates</p>
            <p className="font-semibold text-gray-900 text-sm">
              {formatDate(inputs.startDate)} → {formatDate(inputs.endDate)}
            </p>
            <p className="text-xs text-gray-600 mt-1">{getDays()} days trip</p>
          </div>
        </div>

        {/* Travelers */}
        <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
          <Users className="w-5 h-5 text-purple-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-600 mb-1">Travelers</p>
            <p className="font-semibold text-gray-900">{inputs.travelers} {inputs.travelers === 1 ? 'Person' : 'People'}</p>
          </div>
        </div>

        {/* Budget */}
        <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
          <DollarSign className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-600 mb-1">Budget</p>
            <p className="font-semibold text-gray-900 capitalize">{inputs.budget.replace('-', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Selections */}
      {(selectedFlight || selectedHotel) && (
        <div className="pt-4 border-t border-gray-200 space-y-3">
          <h4 className="font-semibold text-gray-900 text-sm">Your Selections</h4>
          
          {selectedFlight && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-900">Flight Selected</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">{selectedFlight.airlines?.join(', ')} {selectedFlight.flight_number}</p>
              <div className="text-xs text-gray-600 mt-1 space-y-1">
                <p>🛫 {selectedFlight.departure?.airport} at {selectedFlight.departure?.time}</p>
                <p>🛬 {selectedFlight.arrival?.airport} at {selectedFlight.arrival?.time}</p>
                <p>⏱️ Duration: {selectedFlight.duration}</p>
                <p>💺 {selectedFlight.cabin_class} • {selectedFlight.stops === 0 ? 'Non-stop' : `${selectedFlight.stops} stop(s)`}</p>
              </div>
              <p className="text-lg font-bold text-blue-600 mt-2">
                {currencySymbol}{formatPrice(selectedFlight.price_in_usd)} <span className="text-xs font-normal">for {inputs.travelers} traveler(s)</span>
              </p>
            </div>
          )}

          {selectedHotel && (
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-medium text-purple-900">Hotel</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">{selectedHotel.name}</p>
              {selectedHotel.location && (
                <p className="text-xs text-gray-600">{selectedHotel.location}</p>
              )}
              {selectedHotel.price_per_night && (
                <p className="text-lg font-bold text-purple-600 mt-2">
                  {currencySymbol}{formatPrice(selectedHotel.price_per_night)}/night
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Total Cost */}
      {selectedFlight && selectedHotel && (
        <div className="pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Estimated Total</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {currencySymbol}{formatPrice(getTotalCost())}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Flight + {getDays()} nights accommodation
          </p>
        </div>
      )}

      {/* Confirm Button */}
      {selectedFlight && selectedHotel && onConfirmBooking && (
        <button
          onClick={onConfirmBooking}
          className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          Confirm Booking
        </button>
      )}
    </div>
  );
};

export default TripSummarySidebar;
