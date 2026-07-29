import { z } from 'zod';

/**
 * Schema for a single stop within a day. This validates the RAW shape
 * that comes back from the AI — client-only fields like `visited` and
 * `note` are added afterwards in utils/normalizeTrip.js, not here.
 */
export const stopSchema = z.object({
  name: z.string().trim().min(1, 'Stop name cannot be empty'),
  time: z.string().trim().min(1, 'Stop time cannot be empty'),
  description: z.string().trim().min(1, 'Stop description cannot be empty'),
});

/**
 * Schema for a single day of the itinerary.
 * Requires at least one stop — a day with zero stops is treated as a
 * schema violation ("Unexpected response format.") rather than valid data.
 */
export const daySchema = z.object({
  day: z.number().int().min(1, 'Day number must be a positive integer'),
  title: z.string().trim().min(1, 'Day title cannot be empty'),
  stops: z.array(stopSchema).min(1, 'Each day must have at least one stop'),
});

/**
 * Top-level schema for the full itinerary response.
 * Requires at least one day, so a "success" response can never render
 * an empty trip.
 */
export const tripSchema = z.object({
  destination: z.string().trim().min(1, 'Destination cannot be empty'),
  summary: z.string().trim().min(1, 'Summary cannot be empty'),
  days: z.array(daySchema).min(1, 'Itinerary must include at least one day').max(30, 'Itinerary is unreasonably long'),
});
