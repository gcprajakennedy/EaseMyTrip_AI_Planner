// Smart parser that converts ANY agent response into structured cards

export interface ParsedContent {
  type: 'text' | 'list' | 'steps' | 'info' | 'question';
  title?: string;
  content: string;
  items?: Array<{ label: string; value?: string; price?: number }>;
  icon?: string;
}

export const parseResponseToCards = (response: string): ParsedContent[] => {
  const cards: ParsedContent[] = [];
  const lines = response.split('\n').filter(line => line.trim());
  
  let currentCard: ParsedContent | null = null;
  let currentItems: Array<{ label: string; value?: string; price?: number }> = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines
    if (!line) continue;
    
    // Detect numbered lists (Day 1, Step 1, etc.)
    if (/^(Day|Step|\d+\.)\s+\d+/i.test(line)) {
      if (currentCard) {
        if (currentItems.length > 0) currentCard.items = [...currentItems];
        cards.push(currentCard);
        currentItems = [];
      }
      currentCard = {
        type: 'steps',
        title: line,
        content: '',
        icon: line.toLowerCase().includes('day') ? '📅' : '✓'
      };
      continue;
    }
    
    // Detect bulleted items with prices
    const bulletMatch = line.match(/^[*\-•]\s*\*?\*?([^:*]+)\*?\*?:\s*\$?(\d+)/);
    if (bulletMatch) {
      const label = bulletMatch[1].trim();
      const price = parseInt(bulletMatch[2]);
      currentItems.push({ label, price });
      continue;
    }
    
    // Detect bulleted items without prices
    const simpleBullet = line.match(/^[*\-•]\s*(.+)/);
    if (simpleBullet) {
      currentItems.push({ label: simpleBullet[1].trim() });
      continue;
    }
    
    // Detect key-value pairs (Origin: Chennai, Destination: Bangalore)
    const kvMatch = line.match(/^\*?\*?([^:]+):\*?\*?\s*(.+)/);
    if (kvMatch && !line.includes('?')) {
      const key = kvMatch[1].trim();
      const value = kvMatch[2].trim();
      currentItems.push({ label: key, value });
      continue;
    }
    
    // Detect questions
    if (line.includes('?')) {
      if (currentCard) {
        if (currentItems.length > 0) currentCard.items = [...currentItems];
        cards.push(currentCard);
        currentItems = [];
      }
      currentCard = {
        type: 'question',
        content: line,
        icon: '❓'
      };
      continue;
    }
    
    // Detect section headers (contains key action words)
    const isHeader = /^(here|available|recommended|suggested|important|note|tip)/i.test(line);
    if (isHeader && line.length < 100) {
      if (currentCard && currentItems.length > 0) {
        currentCard.items = [...currentItems];
        cards.push(currentCard);
        currentItems = [];
      }
      currentCard = {
        type: 'info',
        title: line,
        content: '',
        icon: '📋'
      };
      continue;
    }
    
    // Regular content
    if (currentCard) {
      currentCard.content += (currentCard.content ? '\n' : '') + line;
    } else {
      // Start a new text card
      cards.push({
        type: 'text',
        content: line,
        icon: '💬'
      });
    }
  }
  
  // Push last card
  if (currentCard) {
    if (currentItems.length > 0) currentCard.items = [...currentItems];
    cards.push(currentCard);
  }
  
  return cards;
};

// Convert parsed cards to displayable format
export const shouldShowAsCard = (card: ParsedContent): boolean => {
  // Always show as card if it has items, title, or is a question
  return !!(card.items && card.items.length > 0) || 
         !!(card.title) || 
         card.type === 'question' ||
         card.type === 'steps';
};
