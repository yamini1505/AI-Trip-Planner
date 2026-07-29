/**
 * Formats a Trip object into a clean, readable plain-text itinerary
 * suitable for copying to the clipboard, pasting into notes/email, etc.
 *
 * @param {import('../types/trip').Trip} trip
 * @returns {string}
 */
export function formatTripAsText(trip) {
  const lines = [];

  lines.push(trip.destination);
  lines.push(trip.summary);
  lines.push('');

  trip.days.forEach((day) => {
    lines.push(`Day ${day.day}: ${day.title}`);
    day.stops.forEach((stop) => {
      const checkbox = stop.visited ? '[x]' : '[ ]';
      const time = stop.time ? `${stop.time} - ` : '';
      lines.push(`  ${checkbox} ${time}${stop.name}`);
      if (stop.description) lines.push(`      ${stop.description}`);
      if (stop.note) lines.push(`      Note: ${stop.note}`);
    });
    lines.push('');
  });

  return lines.join('\n').trim();
}
