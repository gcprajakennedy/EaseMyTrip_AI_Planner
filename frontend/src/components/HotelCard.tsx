import { Star, MapPin, Wifi, Coffee, Utensils } from 'lucide-react';

interface Hotel {
  name: string;
  location?: string;
  rating?: number;
  price_per_night?: number;
  total_price?: number;
  amenities?: string[];
  description?: string;
  image?: string;
}

interface HotelCardProps {
  hotel: Hotel;
  onSelect?: (hotel: Hotel) => void;
  selected?: boolean;
  currency?: 'INR' | 'USD';
}

const HotelCard = ({ hotel, onSelect, selected, currency = 'INR' }: HotelCardProps) => {
  const currencySymbol = currency === 'INR' ? '₹' : '$';
  
  // Get the correct price per night (ensure we use price_per_night, not total)
  const pricePerNight = hotel.price_per_night || 0;
  
  // Debug logging
  if (hotel.name && (hotel as any).total_price) {
    console.log(`🏨 ${hotel.name}: price_per_night=${hotel.price_per_night}, total_price=${(hotel as any).total_price}`);
  }
  
  // Generate hotel image (using Unsplash for hotel images)
  const getHotelImage = (hotelName: string) => {
    const searchTerm = hotelName.toLowerCase().includes('hotel') ? hotelName : `${hotelName} hotel`;
    return `https://source.unsplash.com/600x400/?luxury-hotel,${encodeURIComponent(searchTerm)}`;
  };

  const formatPrice = (price: number) => {
    // Ensure we're formatting a number, not undefined
    if (!price || isNaN(price)) return '0';
    // Format as Indian number system (with commas)
    return Math.round(price).toLocaleString('en-IN');
  };

  const getAmenityIcon = (amenity: string) => {
    const lower = amenity.toLowerCase();
    if (lower.includes('wifi') || lower.includes('internet')) return <Wifi className="w-4 h-4" />;
    if (lower.includes('breakfast') || lower.includes('food')) return <Utensils className="w-4 h-4" />;
    if (lower.includes('coffee')) return <Coffee className="w-4 h-4" />;
    return <Star className="w-4 h-4" />;
  };

  return (
    <div
      onClick={() => onSelect?.(hotel)}
      className={`
        bg-white rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden group
        ${selected 
          ? 'border-purple-500 shadow-elevation-3 ring-4 ring-purple-100 scale-[1.02]' 
          : 'border-gray-200 hover:border-purple-400 hover:shadow-elevation-2 hover:scale-[1.01]'
        }
      `}
    >
      {/* Hotel Image */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
        <img 
          src={getHotelImage(hotel.name)}
          alt={hotel.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(hotel.name)}&background=9333ea&color=fff&size=600`;
          }}
        />
        {pricePerNight > 0 && (
          <div className="absolute top-3 right-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-full shadow-lg">
            <div className="text-xl font-bold">{currencySymbol}{formatPrice(pricePerNight)}</div>
            <div className="text-xs">per night</div>
          </div>
        )}
      </div>

      {/* Hotel Details */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-900 mb-1">{hotel.name}</h3>
        {hotel.location && (
          <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {hotel.location}
          </p>
        )}
        {/* Location & Rating */}
        <div className="flex items-center justify-between mb-3">
          {hotel.location && (
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>{hotel.location}</span>
            </div>
          )}
          {hotel.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="font-semibold text-gray-900">{hotel.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Description */}
        {hotel.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{hotel.description}</p>
        )}

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {hotel.amenities.slice(0, 4).map((amenity, idx) => (
              <div key={idx} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-700">
                {getAmenityIcon(amenity)}
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        )}

        {/* Price */}
        {pricePerNight > 0 && (
          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <span className="text-sm text-gray-600">Per night</span>
            <div className="text-right">
              <span className="text-2xl font-bold text-green-600">{currencySymbol}{formatPrice(pricePerNight)}</span>
            </div>
          </div>
        )}

        {selected && (
          <div className="mt-3 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full text-center">
            ✓ Selected
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelCard;
