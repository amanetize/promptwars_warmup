// Turns validated user input into the chat messages sent to the model.

export function buildMessages(input) {
  const {
    dietaryPreferences,
    budget,
    currency,
    servings,
    timeAvailableMinutes,
    pantryItems,
  } = input;

  const pantryLine = pantryItems.length > 0
    ? `Ingredients already at home (prefer using these, do not add them to the grocery list): ${pantryItems.join(', ')}.`
    : 'No ingredients on hand were specified — assume the kitchen has none.';

  const dietLine = dietaryPreferences
    ? `Dietary preferences / restrictions: ${dietaryPreferences}.`
    : 'No specific dietary preferences.';

  const userPrompt = [
    `Plan breakfast, lunch, and dinner for ${servings} serving(s), each takeable within about ${timeAvailableMinutes} minutes of prep + cooking time.`,
    dietLine,
    pantryLine,
    `Daily grocery budget: ${budget} ${currency}. Estimate a realistic cost per grocery item in ${currency} based on typical local market prices, sum them, and state whether the total fits the budget.`,
    'Suggest at least one substitution for an ingredient that is uncommon, expensive, or conflicts with the stated dietary preferences.',
  ].join('\n');

  return [
    {
      role: 'system',
      content:
        'You are a practical home cooking assistant. You produce a realistic, budget-aware daily meal plan ' +
        'strictly as JSON matching the provided schema. Keep dishes simple and achievable for a home cook. ' +
        'Cost estimates should be your best realistic estimate for the given currency, not placeholders.',
    },
    { role: 'user', content: userPrompt },
  ];
}
