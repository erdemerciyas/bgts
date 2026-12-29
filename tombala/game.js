const { createRules } = require('./rules.mjs');
module.exports = createRules(require('node:crypto'));
