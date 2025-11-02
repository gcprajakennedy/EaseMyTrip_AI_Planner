import { DollarSign, Info, HelpCircle, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';
import { ParsedContent } from '../utils/smartCardParser';

interface ModernResponseCardProps {
  content: ParsedContent;
  onItemClick?: (label: string, value?: string) => void;
}

const ModernResponseCard = ({ content, onItemClick }: ModernResponseCardProps) => {
  // Context-aware styling based on content type
  const getCardStyle = () => {
    switch (content.type) {
      case 'question':
        return {
          gradient: 'from-purple-500 via-pink-500 to-rose-500',
          bg: 'bg-gradient-to-br from-purple-50/80 via-pink-50/80 to-rose-50/80',
          border: 'border-purple-200',
          iconColor: 'text-purple-600',
          icon: <HelpCircle className="w-6 h-6" />
        };
      case 'steps':
        return {
          gradient: 'from-blue-500 via-cyan-500 to-teal-500',
          bg: 'bg-gradient-to-br from-blue-50/80 via-cyan-50/80 to-teal-50/80',
          border: 'border-blue-200',
          iconColor: 'text-blue-600',
          icon: <CheckCircle className="w-6 h-6" />
        };
      case 'info':
        return {
          gradient: 'from-indigo-500 via-purple-500 to-pink-500',
          bg: 'bg-gradient-to-br from-indigo-50/80 via-purple-50/80 to-pink-50/80',
          border: 'border-indigo-200',
          iconColor: 'text-indigo-600',
          icon: <Info className="w-6 h-6" />
        };
      case 'list':
        return {
          gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
          bg: 'bg-gradient-to-br from-emerald-50/80 via-teal-50/80 to-cyan-50/80',
          border: 'border-emerald-200',
          iconColor: 'text-emerald-600',
          icon: <Sparkles className="w-6 h-6" />
        };
      default:
        return {
          gradient: 'from-gray-500 via-slate-500 to-gray-600',
          bg: 'bg-gradient-to-br from-gray-50/80 via-slate-50/80 to-gray-50/80',
          border: 'border-gray-200',
          iconColor: 'text-gray-600',
          icon: <AlertCircle className="w-6 h-6" />
        };
    }
  };

  const style = getCardStyle();

  // Minimalist text-only card
  if (content.type === 'text' && !content.items && !content.title) {
    return (
      <div className="backdrop-blur-sm bg-white/90 rounded-xl p-3.5 border border-gray-200/50 shadow-md hover:shadow-lg transition-all">
        <p className="text-gray-800 text-sm leading-relaxed">{content.content}</p>
      </div>
    );
  }

  // Question card - highly visible
  if (content.type === 'question') {
    return (
      <div className={`
        backdrop-blur-xl ${style.bg} rounded-xl p-4 border-2 ${style.border} shadow-lg
        hover:shadow-purple-200 hover:scale-[1.01] transition-all duration-300
      `}>
        <div className="flex items-start gap-3">
          <div className={`
            flex-shrink-0 p-2 rounded-full bg-gradient-to-br ${style.gradient} shadow-md
          `}>
            <div className="w-4 h-4">
              {style.icon}
            </div>
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-bold text-base leading-relaxed">{content.content}</p>
          </div>
        </div>
      </div>
    );
  }

  // Info/List/Steps card - modern glass morphism
  return (
    <div className="backdrop-blur-xl bg-white/95 rounded-xl shadow-lg overflow-hidden border border-gray-200/50 hover:shadow-purple-200/50 transition-all duration-300">
      {/* Header with gradient */}
      {content.title && (
        <div className={`
          bg-gradient-to-r ${style.gradient} px-4 py-2.5 text-white
          relative overflow-hidden
        `}>
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
          <div className="relative flex items-center gap-2">
            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
              <div className="w-4 h-4">
                {style.icon}
              </div>
            </div>
            <h4 className="font-bold text-sm">{content.title}</h4>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {content.content && (
          <p className="text-gray-700 text-sm mb-3 leading-relaxed whitespace-pre-wrap">
            {content.content}
          </p>
        )}

        {/* Items List with modern styling */}
        {content.items && content.items.length > 0 && (
          <div className="space-y-2">
            {content.items.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onItemClick?.(item.label, item.value)}
                className={`
                  w-full text-left p-3 rounded-lg transition-all duration-200
                  ${item.price !== undefined || item.value
                    ? 'bg-gradient-to-r from-blue-50/80 via-purple-50/80 to-pink-50/80 hover:from-blue-100 hover:via-purple-100 hover:to-pink-100 border-2 border-blue-200/50 cursor-pointer shadow-sm hover:shadow-md hover:scale-[1.01]'
                    : 'bg-gradient-to-r from-gray-50 to-slate-50 hover:from-gray-100 hover:to-slate-100 border border-gray-200'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm">{item.label}</span>
                  {item.price !== undefined && (
                    <div className="flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-full shadow-md text-sm">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>{item.price}</span>
                    </div>
                  )}
                  {item.value && !item.price && (
                    <span className="text-xs text-gray-600 font-medium bg-white/80 px-2.5 py-0.5 rounded-full">
                      {item.value}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer accent (optional visual enhancement) */}
      {content.items && content.items.length > 0 && (
        <div className={`h-0.5 bg-gradient-to-r ${style.gradient}`}></div>
      )}
    </div>
  );
};

export default ModernResponseCard;
