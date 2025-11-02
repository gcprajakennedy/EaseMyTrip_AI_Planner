import { Calendar, ArrowRight } from 'lucide-react';
import { useState } from 'react';

interface DateRangeCardProps {
  onSelect: (startDate: string, endDate: string) => void;
  minDays?: number;
  maxDays?: number;
}

const DateRangeCard = ({ onSelect, minDays = 1, maxDays = 30 }: DateRangeCardProps) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleConfirm = () => {
    if (startDate && endDate) {
      onSelect(startDate, endDate);
    }
  };

  const quickOptions = [
    { label: 'This Weekend', days: 2 },
    { label: '3 Days', days: 3 },
    { label: '1 Week', days: 7 },
    { label: '2 Weeks', days: 14 },
  ];

  const handleQuickSelect = (days: number) => {
    const start = new Date();
    start.setDate(start.getDate() + 1); // Start tomorrow
    const end = new Date(start);
    end.setDate(end.getDate() + days - 1);
    
    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];
    
    setStartDate(startStr);
    setEndDate(endStr);
    onSelect(startStr, endStr);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-bold text-gray-900">Select Travel Dates</h3>
      </div>

      {/* Quick Options */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        {quickOptions.map((option) => (
          <button
            key={option.label}
            onClick={() => handleQuickSelect(option.days)}
            className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-lg text-sm font-medium text-gray-900 transition-all"
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Date Inputs */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <ArrowRight className="w-5 h-5 text-gray-400 mt-6" />

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {startDate && endDate && (
        <button
          onClick={handleConfirm}
          className="mt-4 w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 font-medium transition-all"
        >
          Confirm Dates
        </button>
      )}
    </div>
  );
};

export default DateRangeCard;
