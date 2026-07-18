// JSON Schema for the structured meal-plan output requested from the model.
// Passed as response_format.json_schema to OpenRouter so the model's reply
// is validated/constrained server-side instead of hand-parsed free text.

const mealSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short dish name' },
    description: { type: 'string', description: 'One or two sentence description of the dish' },
    ingredients: {
      type: 'array',
      items: { type: 'string' },
      description: 'Ingredients needed for this meal',
    },
    prepTimeMinutes: { type: 'integer', description: 'Estimated preparation + cooking time in minutes' },
  },
  required: ['name', 'description', 'ingredients', 'prepTimeMinutes'],
  additionalProperties: false,
};

export const mealPlanSchema = {
  name: 'cooking_todo_list',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      meals: {
        type: 'object',
        properties: {
          breakfast: mealSchema,
          lunch: mealSchema,
          dinner: mealSchema,
        },
        required: ['breakfast', 'lunch', 'dinner'],
        additionalProperties: false,
      },
      groceryList: {
        type: 'array',
        description: 'Consolidated shopping list needed across all three meals, excluding items the user already has at home',
        items: {
          type: 'object',
          properties: {
            item: { type: 'string' },
            quantity: { type: 'string', description: 'e.g. "2 cups", "500g", "1 bunch"' },
            estimatedCost: { type: 'number', description: 'Estimated cost for this item in the given currency' },
          },
          required: ['item', 'quantity', 'estimatedCost'],
          additionalProperties: false,
        },
      },
      substitutions: {
        type: 'array',
        description: 'Suggested substitutions for ingredients that may be unavailable, expensive, or conflict with dietary preferences',
        items: {
          type: 'object',
          properties: {
            original: { type: 'string' },
            substitute: { type: 'string' },
            reason: { type: 'string' },
          },
          required: ['original', 'substitute', 'reason'],
          additionalProperties: false,
        },
      },
      budget: {
        type: 'object',
        properties: {
          estimatedTotalCost: { type: 'number', description: 'Sum of estimated grocery list costs' },
          isFeasible: { type: 'boolean', description: 'Whether estimatedTotalCost is within the user\'s stated budget' },
          notes: { type: 'string', description: 'Short explanation of the feasibility verdict, and any trade-offs suggested if over budget' },
        },
        required: ['estimatedTotalCost', 'isFeasible', 'notes'],
        additionalProperties: false,
      },
    },
    required: ['meals', 'groceryList', 'substitutions', 'budget'],
    additionalProperties: false,
  },
};
