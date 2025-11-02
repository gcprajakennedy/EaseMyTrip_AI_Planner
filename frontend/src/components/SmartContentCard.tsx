import { DollarSign, Info, HelpCircle, CheckCircle } from 'lucide-react';
import { ParsedContent } from '../utils/smartCardParser';

interface SmartContentCardProps {
  content: ParsedContent;
  onItemClick?: (label: string, value?: string) => void;
}

const SmartContentCard = ({ content, onItemClick }: SmartContentCardProps) => {
  const getIcon = () => {
    const iconMap: Record<string, any> = {
      '📅': '📅',
      '✓': <CheckCircle className="w-5 h-5 text-green-600" />,
      '📋': <Info className="w-5 h-5 text-blue-600" />,
      '❓': <HelpCircle className="w-5 h-5 text-purple-600" />,
      '💬': '💬'
    };
    return iconMap[content.icon || '💬'];
  };

  // Text-only card (minimalist)
  if (content.type === 'text' && !content.items) {
    return (
      <div className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-4 border-l-4 border-blue-500">
        <p className="text-gray-800 text-sm leading-relaxed">{content.content}</p>
      </div>
    );
  }

  // Question card
  if (content.type === 'question') {
    return (
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200 shadow-sm">
        <div className="flex items-start gap-3">
          {typeof getIcon() === 'string' ? (
            <span className="text-2xl">{getIcon()}</span>
          ) : (
            getIcon()
          )}
          <p className="text-gray-900 font-semibold text-base flex-1">{content.content}</p>
        </div>
      </div>
    );
  }

  // Info/List card
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      {content.title && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            {typeof getIcon() === 'string' ? (
              <span className="text-xl">{getIcon()}</span>
            ) : (
              getIcon()
            )}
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

        {/* Items List */}
        {content.items && content.items.length > 0 && (
          <div className="space-y-2">
            {content.items.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onItemClick?.(item.label, item.value)}
                className={`
                  w-full text-left p-3 rounded-lg transition-all
                  ${item.price !== undefined || item.value
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-200 cursor-pointer'
                    : 'bg-gray-50 hover:bg-gray-100'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 text-sm">{item.label}</span>
                  {item.price !== undefined && (
                    <div className="flex items-center gap-1 text-green-600 font-bold">
                      <DollarSign className="w-4 h-4" />
                      <span>{item.price}</span>
                    </div>
                  )}
                  {item.value && (
                    <span className="text-sm text-gray-600">{item.value}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartContentCard;
