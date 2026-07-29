/**
 * Generates a short, sufficiently-unique id for client-side list keys
 * and drag/drop tracking. Not cryptographic — just needs to be unique
 * within a single trip's lifetime in the browser.
 */
function makeId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Converts the validated, read-only AI response into an editable Trip
 * object the UI can mutate: adds stable ids for React keys / drag-drop,
 * and the client-only `visited` / `note` fields that don't come from
 * the AI at all.
 *
 * @param {{destination: string, summary: string, days: Array}} validatedTrip
 * @returns {import('../types/trip').Trip}
 */
export function normalizeTrip(validatedTrip) {
  return {
    destination: validatedTrip.destination,
    summary: validatedTrip.summary,
    days: validatedTrip.days.map((day) => ({
      id: makeId('day'),
      day: day.day,
      title: day.title,
      stops: day.stops.map((stop) => ({
        id: makeId('stop'),
        name: stop.name,
        time: stop.time,
        description: stop.description,
        visited: false,
        note: '',
      })),
    })),
  };
}
