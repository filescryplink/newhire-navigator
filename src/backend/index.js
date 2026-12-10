const api = require('@forge/api');
const { route } = require('@forge/api');
const Resolver = require('@forge/resolver').default;
const {
  makeCql, makeJql, confluenceEvidence, jiraEvidence, buildAnswerDraft, searchTerms
} = require('./evidence');

const resolver = new Resolver();

async function fetchConfluence(question) {
  const cql = makeCql(question);
  // @forge/api v8+ requires the route template literal, not a plain string.
  const response = await api.asUser().requestConfluence(route`/wiki/rest/api/content/search?cql=${cql}&expand=body.storage,version&limit=4`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Confluence API returned ${response.status}`);
  const data = await response.json();
  const base = await jiraSiteUrl();
  return (data.results || []).map((page) => confluenceEvidence(page, base)).filter((item) => item.excerpt || item.url);
}

async function jiraSiteUrl() {
  // getAppContext() does NOT expose siteUrl, and issue.self comes back
  // through the Forge proxy as api.atlassian.com. Jira serverInfo returns
  // the real browsable baseUrl of the installed site.
  try {
    const response = await api.asUser().requestJira(route`/rest/api/3/serverInfo`, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const data = await response.json();
    return data?.baseUrl || null;
  } catch (_) { return null; }
}

async function fetchJira(question, siteUrl) {
  const jql = makeJql(question);
  const response = await api.asUser().requestJira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=4&fields=summary,description,updated`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Jira API returned ${response.status}`);
  const data = await response.json();
  const base = siteUrl || await jiraSiteUrl();
  return (data.issues || []).map((issue) => jiraEvidence(issue, base)).filter((item) => item.excerpt || item.url);
}

async function answerPayload(question, siteUrl) {
  const q = String(question || '').trim();
  if (!q) return { question: '', matches: [], answerDraft: 'Enter a question to search onboarding material.' };
  const outcomes = await Promise.allSettled([fetchConfluence(q), fetchJira(q, siteUrl)]);
  const labels = ['Confluence', 'Jira'];
  const diagnostics = outcomes.map((outcome, i) => outcome.status === 'fulfilled'
    ? `${labels[i]}: ok, ${outcome.value.length} result(s)`
    : `${labels[i]}: FAILED (${outcome.reason?.message || outcome.reason})`).join(' | ');
  const matches = outcomes.flatMap((outcome) => outcome.status === 'fulfilled' ? outcome.value : []);
  const failures = outcomes.filter((outcome) => outcome.status === 'rejected');
  return {
    question: q,
    matches: matches.slice(0, 6),
    answerDraft: buildAnswerDraft(q, matches),
    note: failures.length ? `One source could not be searched. Check the app scopes and the signed-in user’s access. [${diagnostics}]` : `Evidence bundle only. In Rovo chat, the agent should synthesize the answer from these cited sources. [${diagnostics}]`,
    searchTerms: searchTerms(q)
  };
}

resolver.define('answer', async ({ payload, context }) => answerPayload(payload?.question, context?.siteUrl));

exports.uiResolver = resolver.getDefinitions();
exports.getEvidence = async (event) => {
  const input = event?.inputs || event?.payload || event || {};
  return answerPayload(input.question);
};
