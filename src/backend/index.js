const api = require('@forge/api');
const Resolver = require('@forge/resolver').default;
const {
  makeCql, makeJql, confluenceEvidence, jiraEvidence, buildAnswerDraft, searchTerms
} = require('./evidence');

const resolver = new Resolver();

async function fetchConfluence(question) {
  const cql = makeCql(question);
  const route = `/wiki/rest/api/content/search?cql=${encodeURIComponent(cql)}&expand=body.storage,version&limit=4`;
  const response = await api.asUser().requestConfluence(route, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Confluence API returned ${response.status}`);
  const data = await response.json();
  return (data.results || []).map(confluenceEvidence).filter((item) => item.excerpt || item.url);
}

async function fetchJira(question) {
  const jql = makeJql(question);
  const route = `/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=4&fields=summary,description,updated`;
  const response = await api.asUser().requestJira(route, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Jira API returned ${response.status}`);
  const data = await response.json();
  return (data.issues || []).map(jiraEvidence).filter((item) => item.excerpt || item.url);
}

async function answerPayload(question) {
  const q = String(question || '').trim();
  if (!q) return { question: '', matches: [], answerDraft: 'Enter a question to search onboarding material.' };
  const outcomes = await Promise.allSettled([fetchConfluence(q), fetchJira(q)]);
  const matches = outcomes.flatMap((outcome) => outcome.status === 'fulfilled' ? outcome.value : []);
  const failures = outcomes.filter((outcome) => outcome.status === 'rejected');
  return {
    question: q,
    matches: matches.slice(0, 6),
    answerDraft: buildAnswerDraft(q, matches),
    note: failures.length ? 'One source could not be searched. Check the app scopes and the signed-in user’s access.' : 'Evidence bundle only. In Rovo chat, the agent should synthesize the answer from these cited sources.',
    searchTerms: searchTerms(q)
  };
}

resolver.define('answer', async ({ payload }) => answerPayload(payload?.question));

exports.uiResolver = resolver.getDefinitions();
exports.getEvidence = async (event) => {
  const input = event?.inputs || event?.payload || event || {};
  return answerPayload(input.question);
};
