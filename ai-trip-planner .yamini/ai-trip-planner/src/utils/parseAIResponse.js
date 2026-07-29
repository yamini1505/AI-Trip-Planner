import { tripSchema } from '../schemas/tripSchema';

/**
 * Custom error carrying a user-safe message plus a `reason` code, so the
 * UI can show the exact copy required for each failure mode without
 * string-matching on error messages elsewhere.
 */
export class AIResponseError extends Error {
  constructor(message, reason, cause) {
    super(message);
    this.name = 'AIResponseError';
    this.reason = reason; // 'empty' | 'invalid_json' | 'invalid_schema'
    this.cause = cause;
  }
}

/**
 * Strips markdown code fences and stray prose the model may add despite
 * being told to return JSON only (handles "AI returning markdown" and
 * partially-wrapped plain text). Pure JSON in, JSON out; if there's
 * nothing JSON-shaped to find, the text is returned unchanged and will
 * fail JSON.parse below, which is the correct outcome.
 */
function stripCodeFences(raw) {
  let text = raw.trim();

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }

  if (!text.startsWith('{')) {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      text = text.slice(firstBrace, lastBrace + 1);
    }
  }

  return text;
}

/**
 * Parses and validates a raw AI text response into a Trip object.
 * Throws AIResponseError with the exact spec-required message for each
 * failure mode. Callers must never render the raw string on error.
 *
 * @param {string} rawText
 * @returns {{destination: string, summary: string, days: Array}}
 */
export function parseAIResponse(rawText) {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new AIResponseError('No itinerary generated.', 'empty');
  }

  const cleaned = stripCodeFences(rawText);

  let parsedJson;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch (err) {
    // Covers "AI returning plain text" and genuinely malformed JSON.
    throw new AIResponseError('AI returned invalid JSON.', 'invalid_json', err);
  }

  // An empty object/array parses fine as JSON but has no itinerary in it.
  if (
    parsedJson === null ||
    typeof parsedJson !== 'object' ||
    Array.isArray(parsedJson) ||
    Object.keys(parsedJson).length === 0
  ) {
    throw new AIResponseError('No itinerary generated.', 'empty');
  }

  const result = tripSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new AIResponseError('Unexpected response format.', 'invalid_schema', result.error);
  }

  return result.data;
}
