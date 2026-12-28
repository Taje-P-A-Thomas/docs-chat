// Builds one line of a sample-mode answer and the handbook phrases (needles) that back it up.
/** @param {string} text @param {...string} needles @returns {import('./handbook-answers').AnswerLine} */
const L = (text, ...needles) => ({ text, needles });

module.exports = { L };
