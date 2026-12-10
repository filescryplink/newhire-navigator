const assert = require('node:assert/strict');
const {
  searchTerms, makeCql, makeJql, stripHtml, flattenAdf,
  confluenceEvidence, jiraEvidence, buildAnswerDraft
} = require('../src/backend/evidence');

assert.deepEqual(searchTerms('Quy trình release ra sao?'), ['release']);
assert.match(makeCql('release'), /type = page AND/);
assert.match(makeJql('pull request'), /text ~ "pull"/);
assert.equal(stripHtml('<p>Cut from <b>main</b> &amp; deploy</p>'), 'Cut from main & deploy');
assert.equal(flattenAdf({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }] }), 'Hello');
const page = confluenceEvidence({ title: 'Release', body: { storage: { value: '<p>CI green.</p>' } }, _links: { base: 'https://acme.atlassian.net/wiki', webui: '/spaces/ENG/pages/1/Release' } });
assert.equal(page.excerpt, 'CI green.');
assert.equal(page.url, 'https://acme.atlassian.net/wiki/spaces/ENG/pages/1/Release');
const issue = jiraEvidence({ key: 'ENG-1', self: 'https://acme.atlassian.net/rest/api/3/issue/1', fields: { summary: 'Deploy', description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Approve staged rollout' }] }] } } });
assert.equal(issue.url, 'https://acme.atlassian.net/browse/ENG-1');
assert.match(buildAnswerDraft('release?', [page]), /Release/);
console.log('PASS: query builders, Confluence/Jira body parsing, citation links, answer draft.');
