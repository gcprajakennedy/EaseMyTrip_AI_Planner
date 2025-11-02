// Parse agent responses to extract structured data

interface ParsedResponse {
  text: string;
  flights?: any[];
  hotels?: any[];
  itinerary?: any[];
  hasStructuredData: boolean;
}

export const parseAgentResponse = (response: string): ParsedResponse => {
  const result: ParsedResponse = {
    text: response,
    hasStructuredData: false
  };

  try {
    // Try to find JSON data in the response
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      const jsonData = JSON.parse(jsonMatch[1]);
      
      if (jsonData.flights) {
        result.flights = jsonData.flights;
        result.hasStructuredData = true;
      }
      
      if (jsonData.hotels) {
        result.hotels = jsonData.hotels;
        result.hasStructuredData = true;
      }
      
      if (jsonData.itinerary) {
        result.itinerary = jsonData.itinerary;
        result.hasStructuredData = true;
      }
    }

    // Extract flight information from text patterns
    if (!result.flights) {
      const flightPattern = /Flight.*?(\w+\d+).*?\$(\d+)/gi;
      const matches = [...response.matchAll(flightPattern)];
      if (matches.length > 0) {
        // Found flight mentions but no structured data
        // Keep as text for now
      }
    }

  } catch (e) {
    // JSON parsing failed, keep as text
    console.debug('Could not parse structured data from response', e);
  }

  return result;
};

// Extract flight data from backend response
export const extractFlightsFromBackend = (data: any): any[] | null => {
  if (!data) return null;
  
  // Check if data contains flight array
  if (data.flights && Array.isArray(data.flights)) {
    return data.flights;
  }
  
  // Check nested structures
  if (data.flight && data.flight.flights) {
    return data.flight.flights;
  }
  
  return null;
};

// Extract hotel data from backend response
export const extractHotelsFromBackend = (data: any): any[] | null => {
  if (!data) return null;
  
  if (data.hotels && Array.isArray(data.hotels)) {
    return data.hotels;
  }
  
  if (data.hotel && data.hotel.hotels) {
    return data.hotel.hotels;
  }
  
  return null;
};

// Check if response contains a question from agent
export const isAgentQuestion = (response: string): boolean => {
  const questionIndicators = [
    '?',
    'would you like',
    'do you prefer',
    'what is your',
    'when would you',
    'tell me',
    'let me know',
    'could you'
  ];
  
  const lowerResponse = response.toLowerCase();
  return questionIndicators.some(indicator => lowerResponse.includes(indicator));
};

// Format date for display
export const formatDateDisplay = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};
