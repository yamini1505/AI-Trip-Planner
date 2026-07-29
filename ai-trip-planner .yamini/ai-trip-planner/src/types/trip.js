/**
 * This project uses plain JS + JSDoc typedefs instead of TypeScript, so
 * editors still get autocomplete/type-checking without a build step change.
 *
 * @typedef {Object} Stop
 * @property {string} id            - client-generated unique id (not from AI)
 * @property {string} name
 * @property {string} time
 * @property {string} description
 * @property {boolean} visited      - client-only state, defaults to false
 * @property {string} note          - client-only state, defaults to ''
 *
 * @typedef {Object} Day
 * @property {string} id            - client-generated unique id (not from AI)
 * @property {number} day           - day number as returned by the AI
 * @property {string} title
 * @property {Stop[]} stops
 *
 * @typedef {Object} Trip
 * @property {string} destination
 * @property {string} summary
 * @property {Day[]} days
 */

export {};
