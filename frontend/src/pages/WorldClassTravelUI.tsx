import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Plane, Building2, Calendar, MapPin, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import FlightCard from '../components/FlightCard';
import HotelCard from '../components/HotelCard';
import DetailedItineraryCard from '../components/DetailedItineraryCard';
import DynamicOptionCard from '../components/DynamicOptionCard';
import DateRangeCard from '../components/DateRangeCard';
import BudgetCard from '../components/BudgetCard';
import QuickActionCard from '../components/QuickActionCard';
import ModernResponseCard from '../components/ModernResponseCard';
import { detectCardType } from '../utils/cardDetector';
import { parseResponseToCards } from '../utils/smartCardParser';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  flights?: any[];
  hotels?: any[];
  itinerary?: any[];
  cardType?: 'seat' | 'preference' | 'date' | 'budget' | 'yesno' | 'options' | 'none';
  cardData?: any;
}

const WorldClassTravelUI = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '👋 Welcome to EasyMyTrip-with-AI!\n\nYour intelligent travel companion powered by Google Vertex AI multi-agent system.\n\n✨ I can help you:\n• Plan complete trips with real-time data\n• Find and compare flights instantly\n• Recommend perfect hotels\n• Create personalized itineraries\n• Book everything seamlessly\n\n💬 Where would you like to explore?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await api.post('/api/v1/reasoning/query', {
        prompt: userMessage.content,
        session_id: sessionId || null
      });

      if (response.data.session_id && !sessionId) {
        setSessionId(response.data.session_id);
      }

      const flights = response.data.flights || null;
      const hotels = response.data.hotels || null;
      const itinerary = response.data.itinerary || null;
      const responseText = response.data.response || 'I apologize, but I couldn\'t generate a response. Please try again.';

      const cardInfo = detectCardType(responseText);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: new Date(),
        flights,
        hotels,
        itinerary,
        cardType: cardInfo.type,
        cardData: cardInfo.data
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Sorry, I encountered an error: ${error.response?.data?.detail || error.message || 'Unable to connect to AI service'}. Please try again.`,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
      toast.error('Failed to get response from AI');
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputMessage(prompt);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleFlightSelect = async (flight: any) => {
    setSelectedFlight(flight);
    const confirmMessage = `I'd like to book the ${flight.airlines.join(' + ')} flight ${flight.flight_number} for $${flight.price_in_usd}`;
    setInputMessage(confirmMessage);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleHotelSelect = async (hotel: any) => {
    setSelectedHotel(hotel);
    const confirmMessage = `I'd like to book ${hotel.name}${hotel.price_per_night ? ` at $${hotel.price_per_night} per night` : ''}`;
    setInputMessage(confirmMessage);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleDateSelect = (startDate: string, endDate: string) => {
    const message = `I'd like to travel from ${startDate} to ${endDate}`;
    setInputMessage(message);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleBudgetSelect = (budgetType: string) => {
    const budgetMap: Record<string, string> = {
      'budget': 'budget-friendly, under $500',
      'mid-range': 'mid-range, between $500-$2000',
      'luxury': 'luxury experience, $2000 and above'
    };
    const message = `My budget is ${budgetMap[budgetType] || budgetType}`;
    setInputMessage(message);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleYesNoSelect = (answer: 'yes' | 'no') => {
    setInputMessage(answer);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleDynamicOptionSelect = (optionId: string, optionLabel?: string) => {
    const message = optionLabel || optionId;
    setInputMessage(message);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handleSmartCardClick = (label: string, value?: string) => {
    const message = value || label;
    setInputMessage(message);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const quickPrompts = [
    { icon: '🏖️', text: 'Beach Vacation', prompt: 'Plan a relaxing beach vacation' },
    { icon: '🏔️', text: 'Mountain Trek', prompt: 'Plan a mountain trekking adventure' },
    { icon: '🏛️', text: 'Cultural Tour', prompt: 'Plan a cultural and historical tour' },
    { icon: '🌆', text: 'City Break', prompt: 'Plan a weekend city break' }
  ];

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 overflow-hidden">
      {/* Premium Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-xl shadow-md">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  EasyMyTrip-with-AI
                </h1>
                <p className="text-xs text-gray-600">Powered by Google Vertex AI</p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-700 font-medium">AI Active</span>
              </div>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex max-w-[1400px] mx-auto w-full">
          
          {/* Left Sidebar - Quick Actions */}
          <aside className={`
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            lg:translate-x-0 lg:static fixed inset-y-0 left-0 z-40
            w-64 bg-white border-r border-gray-200 overflow-y-auto transition-transform
            flex flex-col
          `}>
            <div className="p-4 space-y-4">
              {/* Quick Start */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Quick Start
                </h3>
                <div className="space-y-2">
                  {quickPrompts.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        handleQuickPrompt(item.prompt);
                        setSidebarOpen(false);
                      }}
                      className="w-full text-left px-3 py-2.5 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-lg transition-all border border-transparent hover:border-blue-200"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-xs font-medium text-gray-700">{item.text}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Items */}
              {(selectedFlight || selectedHotel) && (
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    Your Selection
                  </h3>
                  <div className="space-y-2">
                    {selectedFlight && (
                      <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 mb-1">
                          <Plane className="w-3.5 h-3.5" />
                          <span>Flight</span>
                        </div>
                        <p className="text-xs text-blue-700 font-medium truncate">{selectedFlight.flight_number}</p>
                        <p className="text-xs text-blue-600">${selectedFlight.price_in_usd}</p>
                      </div>
                    )}
                    {selectedHotel && (
                      <div className="p-2.5 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="flex items-center gap-2 text-xs font-semibold text-purple-900 mb-1">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>Hotel</span>
                        </div>
                        <p className="text-xs text-purple-700 font-medium truncate">{selectedHotel.name}</p>
                        {selectedHotel.price_per_night && (
                          <p className="text-xs text-purple-600">${selectedHotel.price_per_night}/night</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Chat Area */}
          <main className="flex-1 flex flex-col min-w-0 bg-white">
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-4xl mx-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                    
                    <div className={`flex flex-col ${message.role === 'user' ? 'items-end max-w-[75%]' : 'items-start flex-1'}`}>
                      {/* Message Content */}
                      {message.role === 'assistant' ? (
                        <div className="w-full space-y-3">
                          {parseResponseToCards(message.content).map((card, idx) => (
                            <ModernResponseCard 
                              key={idx} 
                              content={card}
                              onItemClick={handleSmartCardClick}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm">
                          <p className="text-sm leading-relaxed">{message.content}</p>
                        </div>
                      )}

                      {/* Flights */}
                      {message.flights && message.flights.length > 0 && (
                        <div className="mt-3 w-full">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-2 px-1">
                            <Plane className="w-4 h-4 text-blue-600" />
                            <span>Available Flights</span>
                          </div>
                          <div className="grid grid-cols-1 gap-3">
                            {message.flights.map((flight, idx) => (
                              <FlightCard
                                key={idx}
                                flight={flight}
                                onSelect={handleFlightSelect}
                                selected={selectedFlight?.flight_number === flight.flight_number}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Hotels */}
                      {message.hotels && message.hotels.length > 0 && (
                        <div className="mt-3 w-full">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-2 px-1">
                            <Building2 className="w-4 h-4 text-purple-600" />
                            <span>Recommended Hotels</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {message.hotels.map((hotel, idx) => (
                              <HotelCard
                                key={idx}
                                hotel={hotel}
                                onSelect={handleHotelSelect}
                                selected={selectedHotel?.name === hotel.name}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Itinerary */}
                      {message.itinerary && message.itinerary.length > 0 && (
                        <div className="mt-3 w-full">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-2 px-1">
                            <Calendar className="w-4 h-4 text-green-600" />
                            <span>Your Itinerary</span>
                          </div>
                          <div className="space-y-3">
                            {message.itinerary.map((day, idx) => (
                              <DetailedItineraryCard key={idx} itinerary={day} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Cards */}
                      {message.cardType && message.cardType !== 'none' && message.role === 'assistant' && (
                        <div className="mt-3 w-full">
                          {message.cardType === 'options' && message.cardData && (
                            <DynamicOptionCard
                              title={message.cardData.title}
                              subtitle={message.cardData.subtitle}
                              options={message.cardData.options}
                              onSelect={(id) => {
                                const option = message.cardData.options.find((opt: any) => opt.id === id);
                                handleDynamicOptionSelect(id, option?.label);
                              }}
                            />
                          )}
                          
                          {message.cardType === 'date' && (
                            <DateRangeCard onSelect={handleDateSelect} />
                          )}
                          
                          {message.cardType === 'budget' && (
                            <BudgetCard onSelect={handleBudgetSelect} />
                          )}
                          
                          {message.cardType === 'yesno' && message.cardData && (
                            <QuickActionCard
                              question={message.cardData.question}
                              onYes={() => handleYesNoSelect('yes')}
                              onNo={() => handleYesNoSelect('no')}
                            />
                          )}
                        </div>
                      )}

                      <span className="text-xs text-gray-400 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {message.role === 'user' && (
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex gap-2">
                    <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="px-4 py-2.5 bg-gray-100 rounded-xl">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area - Fixed Bottom */}
            <div className="border-t border-gray-200 bg-white p-4">
              <div className="max-w-4xl mx-auto">
                <form onSubmit={sendMessage} className="flex gap-2">
                  <textarea
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(e);
                      }
                    }}
                    placeholder="Ask me anything about your travel plans..."
                    className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    rows={1}
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !inputMessage.trim()}
                    className="px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default WorldClassTravelUI;
