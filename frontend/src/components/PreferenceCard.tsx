import { Check } from 'lucide-react';

interface PreferenceOption {
  id: string;
  label: string;
  icon: string;
  description?: string;
}

interface PreferenceCardProps {
  title: string;
  subtitle?: string;
  options: PreferenceOption[];
  onSelect: (optionId: string) => void;
  selected?: string[];
  multiSelect?: boolean;
}

const PreferenceCard = ({ 
  title, 
  subtitle, 
  options, 
  onSelect, 
  selected = [], 
  multiSelect = false 
}: PreferenceCardProps) => {
  const isSelected = (id: string) => selected.includes(id);

  const handleSelect = (id: string) => {
    onSelect(id);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => handleSelect(option.id)}
            className={`
              relative p-4 rounded-lg border-2 transition-all text-center
              ${isSelected(option.id)
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }
            `}
          >
            <div className="text-3xl mb-2">{option.icon}</div>
            <div className="font-semibold text-gray-900 text-sm">{option.label}</div>
            {option.description && (
              <div className="text-xs text-gray-600 mt-1">{option.description}</div>
            )}
            {isSelected(option.id) && (
              <div className="absolute top-2 right-2">
                <Check className="w-5 h-5 text-blue-600" />
              </div>
            )}
          </button>
        ))}
      </div>
      
      {multiSelect && (
        <div className="mt-3 text-xs text-gray-500 text-center">
          You can select multiple options
        </div>
      )}
    </div>
  );
};

export default PreferenceCard;
