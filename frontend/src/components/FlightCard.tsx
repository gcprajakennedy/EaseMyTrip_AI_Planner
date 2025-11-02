import { Clock, MapPin } from 'lucide-react';

interface Flight {
  flight_number: string;
  departure: {
    airport?: string;
    time?: string;
    date?: string;
    // Legacy format support
    city_name?: string;
    airport_code?: string;
    timestamp?: string;
  };
  arrival: {
    airport?: string;
    time?: string;
    date?: string;
    // Legacy format support
    city_name?: string;
    airport_code?: string;
    timestamp?: string;
  };
  airlines: string[];
  price?: number;
  price_in_usd?: number;
  number_of_stops?: number;
  stops?: number;
  duration?: string;
  currency?: string;
}

interface FlightCardProps {
  flight: Flight;
  onSelect?: (flight: Flight) => void;
  selected?: boolean;
  currency?: 'INR' | 'USD';
}

const FlightCard = ({ flight, onSelect, selected, currency = 'INR' }: FlightCardProps) => {
  // Use currency from flight data or default to INR
  const actualCurrency = flight.currency || currency;
  const currencySymbol = actualCurrency === 'INR' ? '₹' : '$';
  
  const formatTime = (timeStr?: string, timestamp?: string) => {
    // Handle new format (time string like "06:30")
    if (timeStr) {
      return timeStr;
    }
    // Handle legacy format (timestamp)
    if (timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    return '--:--';
  };

  const formatDate = (dateStr?: string, timestamp?: string) => {
    // Handle new format (date string like "2025-11-17")
    if (dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    // Handle legacy format (timestamp)
    if (timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return 'Invalid Date';
  };

  const formatPrice = (price: number) => {
    return price?.toLocaleString('en-IN') || '0';
  };

  // Flexible price extraction
  const getPrice = () => {
    return flight.price || flight.price_in_usd || 0;
  };
  
  // Get airport code
  const getAirportCode = (location: any) => {
    return location.airport || location.airport_code || '---';
  };

  // Get airline logo (using placeholder service)
  const getAirlineLogo = (airline: string) => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(airline)}&background=1d4ed8&color=fff&size=64&bold=true`;
  };

  return (
    <div
      onClick={() => onSelect?.(flight)}
      className={`
        relative bg-white rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden group
        ${selected 
          ? 'border-blue-500 shadow-elevation-3 ring-4 ring-blue-100 scale-[1.02]' 
          : 'border-gray-200 hover:border-blue-400 hover:shadow-elevation-2 hover:scale-[1.01]'
        }
      `}
    >
      {/* Top Section - Airline & Price with Logo */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 px-4 py-3 text-white">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-md">
              <img 
                src={getAirlineLogo(flight.airlines[0])} 
                alt={flight.airlines[0]}
                className="w-10 h-10 rounded"
              />
            </div>
            <div>
              <div className="font-bold text-lg">{flight.airlines.join(' + ')}</div>
              <div className="text-sm opacity-90">{flight.flight_number}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{currencySymbol}{formatPrice(getPrice())}</div>
            <div className="text-xs opacity-90">per person</div>
          </div>
        </div>
      </div>

      {/* Flight Details */}
      <div className="flex items-center justify-between p-4">
        {/* Departure */}
        <div className="flex-1">
          <div className="text-2xl font-bold text-gray-900">{formatTime(flight.departure.time, flight.departure.timestamp)}</div>
          <div className="text-sm text-gray-600">{getAirportCode(flight.departure)}</div>
          <div className="text-xs text-gray-500">{formatDate(flight.departure.date, flight.departure.timestamp)}</div>
        </div>

        {/* Duration/Stops */}
        <div className="flex-1 flex flex-col items-center px-4">
          <div className="text-xs text-gray-500 mb-1">
            {(flight.stops ?? flight.number_of_stops ?? 0) === 0 ? 'Non-stop' : `${flight.stops ?? flight.number_of_stops} stop${(flight.stops ?? flight.number_of_stops ?? 0) > 1 ? 's' : ''}`}
          </div>
          <div className="w-full h-px bg-gray-300 relative">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full"></div>
          </div>
          <MapPin className="w-4 h-4 text-gray-400 mt-1" />
        </div>

        {/* Arrival */}
        <div className="flex-1 text-right">
          <div className="text-2xl font-bold text-gray-900">{formatTime(flight.arrival.time, flight.arrival.timestamp)}</div>
          <div className="text-sm text-gray-600">{getAirportCode(flight.arrival)}</div>
          <div className="text-xs text-gray-500">{formatDate(flight.arrival.date, flight.arrival.timestamp)}</div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{flight.duration || `${getAirportCode(flight.departure)} → ${getAirportCode(flight.arrival)}`}</span>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 mb-1">Total Price</div>
            <span className="text-xl font-bold text-green-600">{currencySymbol}{formatPrice(getPrice())}</span>
          </div>
        </div>
      </div>

      {selected && (
        <div className="mt-3 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full text-center">
          ✓ Selected
        </div>
      )}
    </div>
  );
};

export default FlightCard;
