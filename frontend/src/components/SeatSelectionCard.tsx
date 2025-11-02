import { Check } from 'lucide-react';

interface SeatOption {
  type: string;
  label: string;
  icon: string;
  description?: string;
}

interface SeatSelectionCardProps {
  flightNumber?: string;
  onSelect: (seatType: string) => void;
  selected?: string;
}

const SeatSelectionCard = ({ flightNumber, onSelect, selected }: SeatSelectionCardProps) => {
  const seatOptions: SeatOption[] = [
    { type: 'window', label: 'Window Seat', icon: '🪟', description: 'Great views' },
    { type: 'aisle', label: 'Aisle Seat', icon: '🚶', description: 'Easy access' },
    { type: 'middle', label: 'Middle Seat', icon: '💺', description: 'Between passengers' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        Select Your Seat Preference
        {flightNumber && <span className="text-sm text-gray-600 ml-2">({flightNumber})</span>}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {seatOptions.map((option) => (
          <button
            key={option.type}
            onClick={() => onSelect(option.type)}
            className={`
              relative p-4 rounded-lg border-2 transition-all text-center
              ${selected === option.type 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }
            `}
          >
            <div className="text-4xl mb-2">{option.icon}</div>
            <div className="font-semibold text-gray-900">{option.label}</div>
            {option.description && (
              <div className="text-xs text-gray-600 mt-1">{option.description}</div>
            )}
            {selected === option.type && (
              <div className="absolute top-2 right-2">
                <Check className="w-5 h-5 text-blue-600" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SeatSelectionCard;
