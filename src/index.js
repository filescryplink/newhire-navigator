// Forge function entry point: manifest handlers index.uiResolver and
// index.getEvidence resolve against src/index.js. The real implementation
// lives in src/backend/index.js (with evidence.js beside it).
module.exports = require('./backend/index.js');
