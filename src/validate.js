export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

const MAX_TEXT_LENGTH = 200;
const MAX_PANTRY_ITEMS = 30;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Validates and normalizes the raw request body into the shape promptBuilder expects.
// Throws ValidationError with a user-facing message on any bad input.
export function validatePlanRequest(body) {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const { dietaryPreferences, budget, currency, servings, timeAvailableMinutes, pantryItems } = body;

  if (dietaryPreferences !== undefined) {
    if (typeof dietaryPreferences !== 'string' || dietaryPreferences.length > MAX_TEXT_LENGTH) {
      throw new ValidationError(`dietaryPreferences must be a string up to ${MAX_TEXT_LENGTH} characters.`);
    }
  }

  if (typeof budget !== 'number' || !Number.isFinite(budget) || budget <= 0) {
    throw new ValidationError('budget must be a positive number.');
  }

  const normalizedCurrency = currency !== undefined ? currency : 'INR';
  if (typeof normalizedCurrency !== 'string' || normalizedCurrency.length === 0 || normalizedCurrency.length > 5) {
    throw new ValidationError('currency must be a short string (e.g. "INR", "USD").');
  }

  const normalizedServings = servings !== undefined ? servings : 1;
  if (!Number.isInteger(normalizedServings) || normalizedServings < 1 || normalizedServings > 12) {
    throw new ValidationError('servings must be an integer between 1 and 12.');
  }

  const normalizedTime = timeAvailableMinutes !== undefined ? timeAvailableMinutes : 60;
  if (!Number.isInteger(normalizedTime) || normalizedTime < 5 || normalizedTime > 480) {
    throw new ValidationError('timeAvailableMinutes must be an integer between 5 and 480.');
  }

  let normalizedPantry = [];
  if (pantryItems !== undefined) {
    if (!Array.isArray(pantryItems) || pantryItems.length > MAX_PANTRY_ITEMS) {
      throw new ValidationError(`pantryItems must be an array of up to ${MAX_PANTRY_ITEMS} strings.`);
    }
    if (!pantryItems.every((item) => isNonEmptyString(item) && item.length <= 50)) {
      throw new ValidationError('Each pantryItems entry must be a non-empty string up to 50 characters.');
    }
    normalizedPantry = pantryItems.map((item) => item.trim());
  }

  return {
    dietaryPreferences: dietaryPreferences?.trim() ?? '',
    budget,
    currency: normalizedCurrency.trim(),
    servings: normalizedServings,
    timeAvailableMinutes: normalizedTime,
    pantryItems: normalizedPantry,
  };
}
