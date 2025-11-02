import { Check, X } from 'lucide-react';

interface QuickActionCardProps {
  question: string;
  onYes: () => void;
  onNo: () => void;
}

const QuickActionCard = ({ question, onYes, onNo }: QuickActionCardProps) => {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200 p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">{question}</h3>
      
      <div className="flex gap-3 justify-center">
        <button
          onClick={onYes}
          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 font-medium transition-all shadow-md hover:shadow-lg"
        >
          <Check className="w-5 h-5" />
          Yes
        </button>
        
        <button
          onClick={onNo}
          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-lg hover:from-gray-500 hover:to-gray-600 font-medium transition-all shadow-md hover:shadow-lg"
        >
          <X className="w-5 h-5" />
          No
        </button>
      </div>
    </div>
  );
};

export default QuickActionCard;
