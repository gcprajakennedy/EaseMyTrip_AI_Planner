import { Check, DollarSign } from 'lucide-react';

interface Option {
  id: string;
  label: string;
  price?: number;
  description?: string;
  icon?: string;
}

interface DynamicOptionCardProps {
  title: string;
  subtitle?: string;
  options: Option[];
  onSelect: (optionId: string) => void;
  selected?: string;
}

const DynamicOptionCard = ({ title, subtitle, options, onSelect, selected }: DynamicOptionCardProps) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.id)}
            className={`
              relative p-4 rounded-lg border-2 transition-all text-center
              ${selected === option.id
                ? 'border-blue-500 bg-blue-50 shadow-md scale-105' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }
            `}
          >
            {option.icon && (
              <div className="text-3xl mb-2">{option.icon}</div>
            )}
            
            <div className="font-bold text-gray-900 text-lg mb-1">{option.label}</div>
            
            {option.price !== undefined && (
              <div className="flex items-center justify-center gap-1 text-green-600 font-semibold">
                <DollarSign className="w-4 h-4" />
                <span>{option.price}</span>
              </div>
            )}
            
            {option.description && (
              <div className="text-xs text-gray-600 mt-1">{option.description}</div>
            )}

            {selected === option.id && (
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

export default DynamicOptionCard;
