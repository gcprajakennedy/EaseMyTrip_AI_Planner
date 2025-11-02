import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Plane, Building2, Calendar as CalendarIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import FlightCard from '../components/FlightCard';
import HotelCard from '../components/HotelCard';
import ItineraryCard from '../components/ItineraryCard';
import SeatSelectionCard from '../components/SeatSelectionCard';
import PreferenceCard from '../components/PreferenceCard';
import DateRangeCard from '../components/DateRangeCard';
import BudgetCard from '../components/BudgetCard';
import QuickActionCard from '../components/QuickActionCard';
import DynamicOptionCard from '../components/DynamicOptionCard';
import { detectCardType } from '../utils/cardDetector';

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

const HomePageEnhanced = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '👋 Hello! I\'m your AI Travel Assistant powered by Google Vertex AI with multi-agent intelligence.\n\n🎯 I can help you:\n• Plan customized trips with real-time data\n• Find and compare flights\n• Recommend hotels and accommodations\n• Create detailed day-by-day itineraries\n• Provide local insights and travel tips\n\n💬 Just tell me where you want to go!',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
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

      // Extract structured data if available
      const flights = response.data.flights || null;
      const hotels = response.data.hotels || null;
      const itinerary = response.data.itinerary || null;
      const responseText = response.data.response || 'I apologize, but I couldn\'t generate a response. Please try again.';

      // Detect if we should show an interactive card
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
    inputRef.current?.focus();
  };

  const handleFlightSelect = async (flight: any) => {
    setSelectedFlight(flight);
    const confirmMessage = `I'd like to select the ${flight.airlines.join(' + ')} flight ${flight.flight_number} for $${flight.price_in_usd}`;
    setInputMessage(confirmMessage);
  };

  const handleHotelSelect = async (hotel: any) => {
    setSelectedHotel(hotel);
    const confirmMessage = `I'd like to book ${hotel.name}${hotel.price_per_night ? ` at $${hotel.price_per_night} per night` : ''}`;
    setInputMessage(confirmMessage);
  };

  const handleSeatSelect = (seatType: string) => {
    const message = `I'd like a ${seatType} seat`;
    setInputMessage(message);
    setTimeout(() => sendMessage(new Event('submit') as any), 100);
  };

  const handlePreferenceSelect = (preferenceId: string) => {
    const message = `I prefer ${preferenceId}`;
    setInputMessage(message);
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

  const quickPrompts = [
    { icon: '🏖️', text: 'Beach vacation in Goa', prompt: 'Plan a relaxing beach vacation in Goa' },
    { icon: '🏔️', text: 'Himalayas adventure', prompt: 'Plan an adventure trip to the Himalayas' },
    { icon: '🏛️', text: 'Historical Rajasthan', prompt: 'Create a historical tour of Rajasthan' },
    { icon: '✈️', text: 'Weekend getaway', prompt: 'Suggest a weekend getaway from Delhi' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Trip Planner</h1>
                <p className="text-sm text-gray-600">Powered by Vertex AI Multi-Agent System</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-700 font-medium">Live</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                    <div className={`flex flex-col max-w-[80%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`px-4 py-3 rounded-2xl ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                      </div>

                      {/* Flight Cards */}
                      {message.flights && message.flights.length > 0 && (
                        <div className="mt-4 w-full space-y-3">
                          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <Plane className="w-4 h-4" />
                            <span>Available Flights</span>
                          </div>
                          {message.flights.map((flight, idx) => (
                            <FlightCard
                              key={idx}
                              flight={flight}
                              onSelect={handleFlightSelect}
                              selected={selectedFlight?.flight_number === flight.flight_number}
                            />
                          ))}
                        </div>
                      )}

                      {/* Hotel Cards */}
                      {message.hotels && message.hotels.length > 0 && (
                        <div className="mt-4 w-full space-y-3">
                          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <Building2 className="w-4 h-4" />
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

                      {/* Itinerary Cards */}
                      {message.itinerary && message.itinerary.length > 0 && (
                        <div className="mt-4 w-full space-y-3">
                          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <CalendarIcon className="w-4 h-4" />
                            <span>Your Itinerary</span>
                          </div>
                          {message.itinerary.map((day, idx) => (
                            <ItineraryCard key={idx} itinerary={day} />
                          ))}
                        </div>
                      )}

                      {/* Interactive Selection Cards */}
                      {message.cardType && message.cardType !== 'none' && message.role === 'assistant' && (
                        <div className="mt-4 w-full">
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
                          
                          {message.cardType === 'seat' && (
                            <SeatSelectionCard onSelect={handleSeatSelect} />
                          )}
                          
                          {message.cardType === 'preference' && message.cardData && (
                            <PreferenceCard
                              title={message.cardData.title}
                              subtitle={message.cardData.subtitle}
                              options={message.cardData.options}
                              multiSelect={message.cardData.multiSelect}
                              onSelect={handlePreferenceSelect}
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

                      <span className="text-xs text-gray-500 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {message.role === 'user' && (
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-600" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="px-4 py-3 bg-gray-100 rounded-2xl">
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

              {/* Input Area */}
              <div className="border-t border-gray-200 p-4 bg-gray-50">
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
                    placeholder="Ask me anything about your trip..."
                    className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !inputMessage.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium"
                  >
                    <Send className="w-5 h-5" />
                    Send
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Prompts */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Start</h3>
              <div className="space-y-2">
                {quickPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickPrompt(item.prompt)}
                    className="w-full text-left px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-xl transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{item.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selection Summary */}
            {(selectedFlight || selectedHotel) && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Your Selections</h3>
                <div className="space-y-3">
                  {selectedFlight && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm font-semibold text-blue-900 mb-1">
                        <Plane className="w-4 h-4" />
                        <span>Flight</span>
                      </div>
                      <p className="text-sm text-blue-700">{selectedFlight.flight_number}</p>
                      <p className="text-xs text-blue-600">${selectedFlight.price_in_usd}</p>
                    </div>
                  )}
                  {selectedHotel && (
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm font-semibold text-purple-900 mb-1">
                        <Building2 className="w-4 h-4" />
                        <span>Hotel</span>
                      </div>
                      <p className="text-sm text-purple-700">{selectedHotel.name}</p>
                      {selectedHotel.price_per_night && (
                        <p className="text-xs text-purple-600">${selectedHotel.price_per_night}/night</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Status */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-lg font-bold mb-2">Multi-Agent Intelligence</h3>
              <p className="text-sm opacity-90 mb-4">
                Powered by Vertex AI with specialized agents working together to plan your perfect trip.
              </p>
              <div className="space-y-2 text-xs opacity-75">
                <div>✓ Planning Agent</div>
                <div>✓ Flight Search Agent</div>
                <div>✓ Hotel Agent</div>
                <div>✓ Activities Agent</div>
                <div>✓ Booking Agent</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePageEnhanced;
