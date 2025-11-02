import { CloudRain, ShoppingBag, Globe, AlertTriangle, DollarSign, Check, X, Phone, Building2 } from 'lucide-react';

interface TravelEssentialsProps {
  essentials: any;
}

const TravelEssentialsCards = ({ essentials }: TravelEssentialsProps) => {
  if (!essentials) return null;

  const { clothing_suggestions, packing_checklist, cultural_insights, safety_info, budget_tracking, weather } = essentials;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Travel Essentials & Smart Tips
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Weather-based Clothing Suggestions */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-blue-100 hover:border-blue-300 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <CloudRain className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">What to Wear</h3>
              <p className="text-sm text-gray-600">
                {weather?.temperature}°C • {weather?.description}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {clothing_suggestions?.map((item: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Smart Packing Checklist */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-purple-100 hover:border-purple-300 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <ShoppingBag className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Packing Checklist</h3>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {packing_checklist?.essentials && (
              <div>
                <p className="font-semibold text-sm text-gray-700 mb-2">📋 Essentials</p>
                <div className="space-y-1">
                  {packing_checklist.essentials.slice(0, 4).map((item: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-4 h-4 border-2 border-gray-300 rounded"></div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {packing_checklist?.toiletries && (
              <div>
                <p className="font-semibold text-sm text-gray-700 mb-2">🧴 Toiletries</p>
                <div className="text-sm text-gray-600">
                  {packing_checklist.toiletries.slice(0, 3).join(", ")}...
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. Local Cultural Insights */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-green-100 hover:border-green-300 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <Globe className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Cultural Insights</h3>
          </div>
          <div className="space-y-3">
            {cultural_insights?.dos && (
              <div>
                <p className="font-semibold text-sm text-green-700 mb-2 flex items-center gap-2">
                  <Check className="w-4 h-4" /> Do's
                </p>
                <div className="space-y-1">
                  {cultural_insights.dos.slice(0, 3).map((item: string, idx: number) => (
                    <div key={idx} className="text-sm text-gray-600 pl-6">• {item}</div>
                  ))}
                </div>
              </div>
            )}
            {cultural_insights?.donts && (
              <div>
                <p className="font-semibold text-sm text-red-700 mb-2 flex items-center gap-2">
                  <X className="w-4 h-4" /> Don'ts
                </p>
                <div className="space-y-1">
                  {cultural_insights.donts.slice(0, 3).map((item: string, idx: number) => (
                    <div key={idx} className="text-sm text-gray-600 pl-6">• {item}</div>
                  ))}
                </div>
              </div>
            )}
            {cultural_insights?.phrases && cultural_insights.phrases.length > 0 && (
              <div className="mt-3 p-3 bg-green-50 rounded-lg">
                <p className="font-semibold text-sm text-green-700 mb-2">🗣️ Useful Phrases</p>
                {cultural_insights.phrases.slice(0, 2).map((p: any, idx: number) => (
                  <div key={idx} className="text-sm text-gray-700">
                    <span className="font-medium">{p.phrase}:</span> {p.local}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 4. Emergency & Safety */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-red-100 hover:border-red-300 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Emergency & Safety</h3>
          </div>
          <div className="space-y-3">
            {safety_info?.emergency_numbers && (
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="font-semibold text-sm text-red-700 mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" /> Emergency Numbers
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Police:</span> {safety_info.emergency_numbers.Police}
                  </div>
                  <div>
                    <span className="font-medium">Ambulance:</span> {safety_info.emergency_numbers.Ambulance}
                  </div>
                  <div>
                    <span className="font-medium">Fire:</span> {safety_info.emergency_numbers.Fire}
                  </div>
                  <div>
                    <span className="font-medium">Tourist:</span> {safety_info.emergency_numbers["Tourist Helpline"]}
                  </div>
                </div>
              </div>
            )}
            {safety_info?.embassies && safety_info.embassies.length > 0 && (
              <div>
                <p className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Embassies/Consulates
                </p>
                {safety_info.embassies.slice(0, 2).map((embassy: any, idx: number) => (
                  <div key={idx} className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">{embassy.country}:</span> {embassy.phone}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 5. Budget Optimization */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-yellow-100 hover:border-yellow-300 transition-all lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-yellow-100 rounded-xl">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Budget Tracker</h3>
          </div>
          {budget_tracking && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">Total Budget</p>
                  <p className="text-xl font-bold text-blue-600">₹{budget_tracking.total_budget?.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-sm text-gray-600">Spent</p>
                  <p className="text-xl font-bold text-red-600">₹{budget_tracking.spent?.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600">Remaining</p>
                  <p className="text-xl font-bold text-green-600">₹{budget_tracking.remaining?.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600">Daily Budget</p>
                  <p className="text-xl font-bold text-purple-600">₹{budget_tracking.daily_budget?.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {/* Budget Progress Bar */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Budget Used</span>
                  <span>{Math.round((budget_tracking.spent / budget_tracking.total_budget) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      budget_tracking.status === 'healthy'
                        ? 'bg-green-600'
                        : budget_tracking.status === 'warning'
                        ? 'bg-yellow-600'
                        : 'bg-red-600'
                    }`}
                    style={{ width: `${Math.min((budget_tracking.spent / budget_tracking.total_budget) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Budget Tips */}
              <div className={`p-4 rounded-lg ${
                budget_tracking.status === 'healthy'
                  ? 'bg-green-50 border border-green-200'
                  : budget_tracking.status === 'warning'
                  ? 'bg-yellow-50 border border-yellow-200'
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="space-y-2">
                  {budget_tracking.tips?.map((tip: string, idx: number) => (
                    <div key={idx} className="text-sm text-gray-700">
                      {idx === 0 ? <strong>{tip}</strong> : `• ${tip}`}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TravelEssentialsCards;
