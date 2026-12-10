const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { searchTerms, buildAnswerDraft } = require('./evidence');
const fixtures = require('./demo-data.json');
const port = Number(process.env.DEMO_API_PORT || 3001);

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method !== 'POST' || req.url !== '/api/answer') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }
  let body = '';
  req.on('data', (chunk) => { body += chunk; if (body.length > 16_384) req.destroy(); });
  req.on('end', () => {
    try {
      const question = String(JSON.parse(body || '{}').question || '').trim();
      const terms = searchTerms(question);
      const matches = fixtures.filter((item) => {
        const text = `${item.title} ${item.excerpt}`.toLowerCase();
        return terms.length === 0 || terms.some((term) => text.includes(term));
      }).slice(0, 6);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        question,
        matches,
        answerDraft: buildAnswerDraft(question, matches),
        note: 'Offline demo fixture. These example records are invented and do not come from an Atlassian site.'
      }));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Send JSON with a question field.' }));
    }
  });
});

server.listen(port, '127.0.0.1', () => console.log(`Mock evidence API listening at http://127.0.0.1:${port}`));
