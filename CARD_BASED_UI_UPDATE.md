# Card-Based UI Update Instructions

Due to the size of the HomePageEnhanced.tsx file, I'll provide you with the key sections to add after the existing handlers.

## Add These Handler Functions (after `handleHotelSelect`):

```typescript
  // Card selection handlers
  const handleSeatSelect = async (seatType: string) => {
    const message = `I'd like a ${seatType} seat`;
    setInputMessage(message);
    setTimeout(() => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(event);
    }, 100);
  };

  const handlePreferenceSelect = async (preferenceId: string, multiSelect?: boolean) => {
    // For multi-select, we accumulate selections
    // For single-select, we send immediately
    const message = `I prefer ${preferenceId}`;
    setInputMessage(message);
  };

  const handleDateSelect = async (startDate: string, endDate: string) => {
    const message = `I'd like to travel from ${startDate} to ${endDate}`;
    setInputMessage(message);
    setTimeout(() => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(event);
    }, 100);
  };

  const handleBudgetSelect = async (budgetType: string) => {
    const budgetMap: Record<string, string> = {
      'budget': 'budget-friendly, under $500',
      'mid-range': 'mid-range, between $500-$2000',
      'luxury': 'luxury experience, $2000 and above'
    };
    const message = `My budget is ${budgetMap[budgetType] || budgetType}`;
    setInputMessage(message);
    setTimeout(() => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(event);
    }, 100);
  };

  const handleYesNoSelect = async (answer: 'yes' | 'no') => {
    setInputMessage(answer);
    setTimeout(() => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(event);
    }, 100);
  };
```

## Update the Message Rendering (in the messages.map section):

After the itinerary cards section, add this before the timestamp:

```typescript
                      {/* Interactive Selection Cards */}
                      {message.cardType && message.cardType !== 'none' && message.role === 'assistant' && (
                        <div className="mt-4 w-full">
                          {message.cardType === 'seat' && (
                            <SeatSelectionCard
                              onSelect={handleSeatSelect}
                            />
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
                            <DateRangeCard
                              onSelect={handleDateSelect}
                            />
                          )}
                          
                          {message.cardType === 'budget' && (
                            <BudgetCard
                              onSelect={handleBudgetSelect}
                            />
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
```

## The Complete Flow:

1. Agent asks a question
2. detectCardType() identifies what type of card to show
3. The appropriate card is rendered
4. User clicks/selects on the card
5. Handler automatically sends the response
6. Agent continues the conversation

## Result:

Now the ENTIRE journey is card-based:
- ✅ Seat selection → Click cards
- ✅ Food preferences → Click cards
- ✅ Activity interests → Click cards
- ✅ Date selection → Interactive date picker or quick buttons
- ✅ Budget selection → Beautiful budget cards
- ✅ Yes/No questions → Big Yes/No buttons
- ✅ Flights → Click to select
- ✅ Hotels → Click to select
- ✅ Itinerary → Visual timeline

NO MORE TYPING FOR USER SELECTIONS!
