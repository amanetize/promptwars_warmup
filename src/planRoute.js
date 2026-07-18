import { validatePlanRequest, ValidationError } from './validate.js';
import { buildMessages } from './promptBuilder.js';
import { mealPlanSchema } from './schema.js';
import { requestStructuredCompletion, OpenRouterError } from './openrouter.js';

// Factory so tests can inject a fake requestCompletion instead of hitting the real API.
export function createPlanHandler({ apiKey, model, requestCompletion = requestStructuredCompletion }) {
  return async function planHandler(req, res) {
    let input;
    try {
      input = validatePlanRequest(req.body);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }

    if (!apiKey) {
      return res.status(503).json({ error: 'Server is missing OPENROUTER_API_KEY configuration.' });
    }

    const messages = buildMessages(input);

    try {
      const plan = await requestCompletion({ apiKey, model, messages, jsonSchema: mealPlanSchema });
      return res.status(200).json(plan);
    } catch (err) {
      if (err instanceof OpenRouterError) {
        const status = err.status >= 400 && err.status < 600 ? err.status : 502;
        return res.status(status).json({ error: err.message });
      }
      console.error('Unexpected error in planHandler:', err);
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  };
}
