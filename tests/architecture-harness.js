const assert = require('node:assert/strict');
const fixtures = require('../src/backend/demo-data.json');
const { searchTerms, buildAnswerDraft } = require('../src/backend/evidence');

const question = 'Quy trình release ra sao?';
const requiredEvidence = ['Engineering handbook: Release process', 'ENG-431: Add release checklist to deployment workflow'];
const terms = searchTerms(question);

function directSearch(q, corpus) {
  const keywords = searchTerms(q);
  return corpus.filter((item) => keywords.some((word) => `${item.title} ${item.excerpt}`.toLowerCase().includes(word)));
}
function nativeRovoAction(q, corpus) {
  const matches = directSearch(q, corpus);
  return { matches, answer: buildAnswerDraft(q, matches), path: 'Rovo agent -> Forge action -> Jira/Confluence REST (simulated)' };
}
function customUiWithModelStub(q, corpus) {
  const matches = directSearch(q, corpus);
  return { matches, answer: buildAnswerDraft(q, matches), path: 'React UI -> Forge function -> model stub (simulated)' };
}
function indexedSearch(q, corpus) {
  const index = corpus.map((item) => ({ item, tokens: new Set(searchTerms(`${item.title} ${item.excerpt}`)) }));
  const keywords = searchTerms(q);
  const matches = index.filter((row) => keywords.some((word) => row.tokens.has(word))).map((row) => row.item);
  return { matches, answer: buildAnswerDraft(q, matches), path: 'pre-indexed content -> semantic-search stand-in (simulated)' };
}

const variants = [
  ['A: Rovo agent + Forge action', nativeRovoAction],
  ['B: Custom UI + Forge + model stub', customUiWithModelStub],
  ['C: Indexed knowledge/search stand-in', indexedSearch]
];
const results = variants.map(([name, run]) => {
  const result = run(question, fixtures);
  const titles = new Set(result.matches.map((item) => item.title));
  const requiredHits = requiredEvidence.filter((title) => titles.has(title)).length;
  const citationCount = result.matches.filter((item) => /^https:\/\//.test(item.url || '')).length;
  assert.equal(requiredHits, 2, `${name}: must return the same two relevant sources`);
  assert.equal(citationCount, 2, `${name}: each matching record must have a link`);
  assert.match(result.answer, /release/i);
  return { name, result: 'PASS', relevantSources: requiredHits, citedSources: citationCount, answer: result.answer };
});

console.log(JSON.stringify({
  harness: 'Harness² offline architecture comparison',
  sameInput: question,
  sharedFixture: 'demo-data.json (synthetic records)',
  sharedChecks: ['both expected sources returned', 'both sources have direct links', 'answer mentions release'],
  variants: results,
  limitation: 'All three are local retrieval-path simulations; no live Forge deployment, Rovo inference, external LLM, or Teamwork Graph indexing was exercised.'
}, null, 2));
