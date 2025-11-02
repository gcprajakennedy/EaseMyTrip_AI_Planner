// Detect what type of interactive card to show based on agent response

export interface CardType {
  type: 'seat' | 'preference' | 'date' | 'budget' | 'yesno' | 'options' | 'none';
  data?: any;
}

export const detectCardType = (response: string): CardType => {
  const lowerResponse = response.toLowerCase();

  // Don't show cards if the agent is confirming received information
  if (
    lowerResponse.includes('i have your') ||
    lowerResponse.includes('great!') && lowerResponse.includes('set') ||
    lowerResponse.includes('got it') ||
    lowerResponse.includes('perfect') ||
    lowerResponse.includes('understood')
  ) {
    // Agent is confirming, check if asking NEW question at the end
    const sentences = response.split(/[.!]/);
    const lastSentences = sentences.slice(-3).join(' ').toLowerCase();
    
    // Only detect from the last question being asked, not confirmation
    if (!lastSentences.includes('?')) {
      return { type: 'none' };
    }
  }

  // Seat selection - must be explicitly asking for seat
  if (
    (lowerResponse.includes('seat preference') || 
     lowerResponse.includes('select your seat') ||
     lowerResponse.includes('which seat') ||
     lowerResponse.includes('seat selection')) &&
    lowerResponse.includes('?')
  ) {
    return { type: 'seat' };
  }

  // Date selection - ONLY if this is the PRIMARY question being asked
  // Must be a direct question about dates, not just mentioning them
  const isPrimaryDateQuestion = 
    lowerResponse.includes('?') &&
    !lowerResponse.includes('i have your') &&
    !lowerResponse.includes('dates set') &&
    !lowerResponse.includes('you selected') &&
    (lowerResponse.includes('when would you like to travel') ||
     lowerResponse.includes('when do you want to travel') ||
     lowerResponse.includes('what are your travel dates') ||
     (lowerResponse.includes('select') && lowerResponse.includes('dates') && lowerResponse.includes('?')) ||
     (lowerResponse.includes('choose') && lowerResponse.includes('dates') && lowerResponse.includes('?')));

  // Only show DateCard if it's THE primary question, not a sub-question in a list
  if (isPrimaryDateQuestion && !lowerResponse.includes('1.') && !lowerResponse.includes('2.')) {
    return { type: 'date' };
  }

  // Budget selection - must be asking explicitly
  if (
    (lowerResponse.includes('what is your budget') ||
     lowerResponse.includes('select your budget') ||
     lowerResponse.includes('how much would you like to spend') ||
     lowerResponse.includes('price range') ||
     lowerResponse.includes('spending budget')) &&
    lowerResponse.includes('?')
  ) {
    return { type: 'budget' };
  }

  // Food preferences
  if (
    lowerResponse.includes('food preference') ||
    lowerResponse.includes('dietary') ||
    lowerResponse.includes('vegan') ||
    lowerResponse.includes('vegetarian')
  ) {
    return {
      type: 'preference',
      data: {
        title: 'Food Preferences',
        options: [
          { id: 'vegan', label: 'Vegan', icon: '🥗' },
          { id: 'vegetarian', label: 'Vegetarian', icon: '🥦' },
          { id: 'non-veg', label: 'Non-Vegetarian', icon: '🍖' },
          { id: 'no-preference', label: 'No Preference', icon: '🍽️' },
        ]
      }
    };
  }

  // Activity interests
  if (
    lowerResponse.includes('interests') ||
    lowerResponse.includes('activities') ||
    lowerResponse.includes('what kind of trip') ||
    lowerResponse.includes('prefer to do')
  ) {
    return {
      type: 'preference',
      data: {
        title: 'Your Interests',
        subtitle: 'Select what you\'d like to experience',
        multiSelect: true,
        options: [
          { id: 'culture', label: 'Culture', icon: '🏛️', description: 'Museums & heritage' },
          { id: 'adventure', label: 'Adventure', icon: '🏔️', description: 'Hiking & sports' },
          { id: 'beach', label: 'Beach', icon: '🏖️', description: 'Relax by the sea' },
          { id: 'food', label: 'Food', icon: '🍜', description: 'Culinary experiences' },
          { id: 'nightlife', label: 'Nightlife', icon: '🌃', description: 'Bars & clubs' },
          { id: 'shopping', label: 'Shopping', icon: '🛍️', description: 'Markets & malls' },
        ]
      }
    };
  }

  // Extract options from bulleted lists (e.g., seat numbers with prices)
  const optionsData = extractOptionsFromList(response);
  if (optionsData && optionsData.options.length > 0) {
    return { type: 'options', data: optionsData };
  }

  // Yes/No questions - only for clear confirmation questions, not open-ended
  // Avoid showing yes/no for "what", "which", "where", "when" questions
  const hasOpenEndedQuestion = 
    lowerResponse.includes('what ') ||
    lowerResponse.includes('which ') ||
    lowerResponse.includes('where ') ||
    lowerResponse.includes('tell me') ||
    lowerResponse.includes('please specify') ||
    lowerResponse.includes('let me know');

  if (
    !hasOpenEndedQuestion &&
    lowerResponse.includes('?') && (
      lowerResponse.includes('would you like to') ||
      lowerResponse.includes('shall i') ||
      lowerResponse.includes('do you want to') ||
      lowerResponse.includes('ready to') ||
      lowerResponse.includes('shall we proceed') ||
      lowerResponse.includes('continue with') ||
      lowerResponse.includes('would this work')
    )
  ) {
    return { type: 'yesno', data: { question: extractQuestion(response) } };
  }

  // No card needed - agent is asking open-ended question requiring text input
  return { type: 'none' };
};

const extractQuestion = (response: string): string => {
  // Find the last question in the response
  const sentences = response.split(/[.!]/);
  const questions = sentences.filter(s => s.includes('?'));
  return questions.length > 0 ? questions[questions.length - 1].trim() : 'Would you like to continue?';
};

// Extract options from bulleted or numbered lists
const extractOptionsFromList = (response: string): { title: string; subtitle?: string; options: any[] } | null => {
  // Look for patterns like:
  // * **1A**: $70
  // * 1A: $70
  // - 1A - $70
  
  const lines = response.split('\n');
  const options: any[] = [];
  let title = '';
  
  // Find title (usually the line before the list or contains "select", "choose", "which")
  const titleLine = lines.find(line => 
    line.toLowerCase().includes('select') ||
    line.toLowerCase().includes('choose') ||
    line.toLowerCase().includes('which') ||
    line.toLowerCase().includes('here are') ||
    line.toLowerCase().includes('available')
  );
  
  if (titleLine) {
    title = titleLine.replace(/[*#-]/g, '').trim();
  }
  
  // Extract options from bulleted lists
  for (const line of lines) {
    // Pattern: * **OPTION**: $PRICE or * OPTION: $PRICE
    const match = line.match(/[*\-•]\s*\*?\*?([^:*]+)\*?\*?:\s*\$?(\d+)/);
    if (match) {
      const label = match[1].trim();
      const price = parseInt(match[2]);
      
      options.push({
        id: label.toLowerCase().replace(/\s+/g, '-'),
        label: label,
        price: price
      });
    }
  }
  
  // Only return if we found at least 2 options (to avoid false positives)
  if (options.length >= 2) {
    return {
      title: title || 'Select an Option',
      options: options
    };
  }
  
  return null;
};

// Check if response is purely informational (no card needed)
export const isInformationalOnly = (response: string): boolean => {
  const lowerResponse = response.toLowerCase();
  
  // If it contains structured data indicators, it's not purely informational
  if (
    lowerResponse.includes('here are') ||
    lowerResponse.includes('i found') ||
    lowerResponse.includes('available')
  ) {
    return false;
  }

  // If it's asking a question, it's not purely informational
  if (lowerResponse.includes('?')) {
    return false;
  }

  return true;
};
