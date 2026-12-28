// Hand-written sample-mode answers for the built-in Tenant Handbook, used by demo.js.
// Each line lists the handbook phrases (needles) that back it up. A line is kept only when at least
// one of its needles is in a returned excerpt, and it cites every excerpt that holds one.
// The topics themselves are in topics-home-and-rent.js and topics-building-life.js; this file keeps their order.
/**
 * One line of an answer and the handbook phrases that back it up.
 * @typedef {{ text: string, needles: string[] }} AnswerLine
 */
/**
 * A handbook topic: the questions it answers, its lines (the first is the lead), and an optional
 * lead for particular questions (it gets the question in lower case).
 * @typedef {{ id: string, match: RegExp[], lines: AnswerLine[], lead?: (q: string) => AnswerLine | null }} Topic
 */

const { L } = require('./answer-line');
const homeAndRent = require('./topics-home-and-rent');
const buildingLife = require('./topics-building-life');

/** The topics in the order they are matched. @type {Topic[]} */
const TOPICS = [...homeAndRent, ...buildingLife];

module.exports = { L, TOPICS };
