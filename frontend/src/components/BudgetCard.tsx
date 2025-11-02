import { DollarSign, Sparkles, TrendingUp } from 'lucide-react';

interface BudgetOption {
  id: string;
  label: string;
  range: string;
  icon: any;
  color: string;
  description: string;
}

interface BudgetCardProps {
  onSelect: (budgetType: string, amount?: number) => void;
  selected?: string;
}

const BudgetCard = ({ onSelect, selected }: BudgetCardProps) => {
  const budgetOptions: BudgetOption[] = [
    {
      id: 'budget',
      label: 'Budget',
      range: 'Under $500',
      icon: DollarSign,
      color: 'from-green-400 to-emerald-500',
      description: 'Affordable & value-focused'
    },
    {
      id: 'mid-range',
      label: 'Mid-Range',
      range: '$500 - $2000',
      icon: TrendingUp,
      color: 'from-blue-400 to-indigo-500',
      description: 'Balanced comfort & cost'
    },
    {
      id: 'luxury',
      label: 'Luxury',
      range: '$2000+',
      icon: Sparkles,
      color: 'from-purple-400 to-pink-500',
      description: 'Premium experience'
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Select Your Budget</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {budgetOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => onSelect(option.id)}
              className={`
                relative p-6 rounded-xl border-2 transition-all group
                ${selected === option.id 
                  ? 'border-blue-500 shadow-lg scale-105' 
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                }
              `}
            >
              <div className={`
                w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${option.color}
                flex items-center justify-center shadow-lg
                ${selected === option.id ? 'scale-110' : 'group-hover:scale-105'}
                transition-transform
              `}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              
              <div className="text-center">
                <div className="font-bold text-gray-900 text-lg mb-1">{option.label}</div>
                <div className="text-sm font-semibold text-gray-700 mb-2">{option.range}</div>
                <div className="text-xs text-gray-600">{option.description}</div>
              </div>

              {selected === option.id && (
                <div className="absolute top-3 right-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 text-center text-xs text-gray-500">
        Prices shown per person for the entire trip
      </div>
    </div>
  );
};

export default BudgetCard;
