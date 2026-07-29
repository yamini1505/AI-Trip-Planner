// AI service: wraps calls to the Gemini generateContent API.

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-latest';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 30000;

/** Thrown for network-level, HTTP-level, or timeout failures (not JSON/schema issues). */
export class AIServiceError extends Error {
  constructor(message, { status, cause } = {}) {
    super(message);
    this.name = 'AIServiceError';
    this.status = status;
    this.cause = cause;
  }
}

/**
 * The exact prompt sent to the model. It is deliberately repetitive
 * about "JSON only" — models drift toward adding commentary, markdown
 * fences, or partial prose otherwise. The example shape mirrors the
 * project spec exactly so field names match the Zod schema.
 */
function buildPrompt(userInput) {
  return `You are a trip-planning AI. Read the trip description below and generate a detailed day-by-day itinerary.

Return ONLY valid JSON. No markdown code fences, no commentary, no explanations, no text before or after the JSON. Output must be a single JSON object and nothing else, matching exactly this shape:

{
  "destination": "Goa",
  "summary": "5-day beach vacation",
  "days": [
    {
      "day": 1,
      "title": "Arrival",
      "stops": [
        { "name": "Calangute Beach", "time": "10:00 AM", "description": "Relax and enjoy the beach" },
        { "name": "Fort Aguada", "time": "4:00 PM", "description": "Historical fort" }
      ]
    }
  ]
}

Rules:
- "days" must have one entry per day of the trip, in order, numbered starting at 1.
- Every day must have at least 2 stops, each with a "name", a "time" (e.g. "9:00 AM"), and a short "description".
- Base the itinerary strictly on the user's description (destination, duration, budget, pace, interests). If duration isn't stated, default to a sensible 5-day trip.
- Do not include any field other than destination, summary, and days.
- Output must be a single JSON object and nothing else — no markdown, no prose.

Trip description:
"""
${userInput}
"""`;
}

/**
 * Calls the OpenAI API to generate a trip itinerary for the given input.
 * Aborts automatically after TIMEOUT_MS. The caller's AbortSignal (used
 * for cancelling stale/superseded requests) is combined with the
 * internal timeout so both cases share one underlying fetch.
 *
 * @param {string} userInput - the trip description entered by the user
 * @param {AbortSignal} externalSignal - aborts if a newer request supersedes this one
 * @returns {Promise<string>} the raw text content from the model (unparsed)
 */
export async function generateTrip(userInput, externalSignal) {
  if (!API_KEY) {
    throw new AIServiceError(
      'Missing API key. Add VITE_GEMINI_API_KEY to your .env file and restart the dev server.'
    );
  }

  const controller = new AbortController();
  // Forward external aborts (a newer request superseding this one) onto our controller.
  externalSignal.addEventListener('abort', () => controller.abort(externalSignal.reason));

  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': API_KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: buildPrompt(userInput),
              },
            ],
          },
        ],
        systemInstruction: {
          parts: [
            {
              text: 'You output only strictly valid JSON. Never include markdown, commentary, or code fences.',
            },
          ],
        },
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.6,
        },
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      if (timedOut) {
        throw new AIServiceError('Request timed out. Please try again.', { cause: err });
      }
      // Superseded by a newer request — let this propagate so the caller
      // (the hook) can recognize AbortError and silently ignore it.
      throw err;
    }
    throw new AIServiceError(
      'Network error: could not reach the AI service. Check your connection and try again.',
      { cause: err }
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = errBody?.error?.message || '';
    } catch {
      // ignore body-parse failures on error responses
    }

    if (response.status === 401 || response.status === 403) {
      throw new AIServiceError('Invalid API key. Check your .env configuration.', { status: response.status });
    }
    if (response.status === 429) {
      throw new AIServiceError('Rate limit reached. Please wait a moment and try again.', {
        status: 429,
      });
    }
    if (response.status >= 500) {
      throw new AIServiceError('The AI service is temporarily unavailable. Please try again.', {
        status: response.status,
      });
    }
    throw new AIServiceError(detail || `Request failed with status ${response.status}.`, {
      status: response.status,
    });
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    // Distinct from a JSON/schema problem — the API call itself succeeded
    // but returned nothing to parse.
    throw new AIServiceError('No itinerary generated.');
  }

  return text;
}
