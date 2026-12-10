const STOPWORDS = new Set([
  'lam', 'sao', 'the', 'nao', 'la', 'gi', 'quy', 'trinh', 'cua', 'team', 'cho',
  'mot', 'nhung', 'cac', 'voi', 'tai', 'khi', 'va', 'ra', 'why', 'how', 'what', 'the',
  'is', 'are', 'to', 'a', 'an', 'of', 'for', 'in', 'on', 'our', 'we'
]);

function searchTerms(question) {
  return [...new Set(String(question || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .match(/[a-z0-9][a-z0-9-]{1,}/g) || [])]
    .filter((word) => !STOPWORDS.has(word))
    .slice(0, 4);
}

function escapeQueryTerm(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function flattenAdf(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(flattenAdf).filter(Boolean).join(' ');
  const ownText = node.type === 'text' ? (node.text || '') : '';
  const children = Array.isArray(node.content) ? node.content.map(flattenAdf).filter(Boolean).join(' ') : '';
  return [ownText, children].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

function truncate(value, max = 900) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function makeCql(question) {
  const terms = searchTerms(question);
  if (!terms.length) return 'type = page ORDER BY lastmodified DESC';
  return `type = page AND (${terms.map((term) => `text ~ "${escapeQueryTerm(term)}"`).join(' OR ')}) ORDER BY lastmodified DESC`;
}

function makeJql(question) {
  const terms = searchTerms(question);
  if (!terms.length) return 'ORDER BY updated DESC';
  return `(${terms.map((term) => `text ~ "${escapeQueryTerm(term)}"`).join(' OR ')}) ORDER BY updated DESC`;
}

function confluenceEvidence(page, siteBase) {
  const body = page?.body?.storage?.value || page?.body?.value || '';
  const links = page?._links || {};
  // The search response puts _links.base at the top level, not per result,
  // so build the URL from the site base (same Atlassian site as Jira).
  // Confluence Cloud lives under /wiki: webui is "/spaces/..." so the
  // base must be "<site>/wiki", otherwise the link 404s.
  let base = siteBase;
  if (base && links.webui && !String(links.webui).startsWith('/wiki')) base = `${base.replace(/\/$/, '')}/wiki`;
  if (!base && links.base) {
    try { base = new URL(links.base).hostname.endsWith('.atlassian.net') ? links.base : null; } catch (_) { base = null; }
  }
  return {
    product: 'Confluence',
    title: page?.title || 'Untitled page',
    excerpt: truncate(stripHtml(body)),
    url: base && links.webui ? `${base}${links.webui}` : null,
    updated: page?.version?.when || null
  };
}

function jiraEvidence(issue, siteUrl) {
  const fields = issue?.fields || {};
  const description = flattenAdf(fields.description);
  // issue.self comes back through the Forge proxy as api.atlassian.com,
  // which is NOT a browsable Jira URL. Prefer the real site URL from the
  // Forge app context (passed in by the backend); fall back to self only
  // when it is a real *.atlassian.net origin.
  let base = siteUrl || null;
  if (!base && issue?.self) {
    const origin = new URL(issue.self).origin;
    base = origin.endsWith('.atlassian.net') ? origin : null;
  }
  return {
    product: 'Jira',
    title: `${issue?.key || 'Issue'}: ${fields.summary || 'Untitled issue'}`,
    excerpt: truncate(description || fields.summary || ''),
    url: base && issue?.key ? `${base}/browse/${encodeURIComponent(issue.key)}` : null,
    updated: fields.updated || null
  };
}

function buildAnswerDraft(question, evidence) {
  if (!evidence.length) return 'I could not find matching onboarding material. Try a team name, system name, or a shorter phrase.';
  const bullets = evidence.slice(0, 3).map((item) => `- ${item.title}: ${item.excerpt}`).join('\n');
  return `I found ${evidence.length} source(s) that may answer “${question}”. Use the linked material below as evidence; verify that each source applies to your team.\n\n${bullets}`;
}

module.exports = {
  searchTerms, escapeQueryTerm, stripHtml, flattenAdf, truncate,
  makeCql, makeJql, confluenceEvidence, jiraEvidence, buildAnswerDraft
};
