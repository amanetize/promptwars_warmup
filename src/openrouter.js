const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

export class OpenRouterError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'OpenRouterError';
    this.status = status;
  }
}

// Calls OpenRouter's chat completions endpoint with a strict JSON schema
// response format, and returns the parsed object. Throws OpenRouterError
// on any non-2xx response or malformed JSON reply, so the caller can
// return a clean error to the client without leaking internals.
export async function requestStructuredCompletion({ apiKey, model, messages, jsonSchema, fetchImpl = fetch }) {
  const response = await fetchImpl(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      response_format: {
        type: 'json_schema',
        json_schema: jsonSchema,
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error(`OpenRouter request failed (${response.status}): ${detail}`);
    throw new OpenRouterError('The AI service is temporarily unavailable. Please try again.', response.status || 502);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new OpenRouterError('OpenRouter response missing content', 502);
  }

  try {
    return JSON.parse(content);
  } catch {
    throw new OpenRouterError('OpenRouter response was not valid JSON', 502);
  }
}
