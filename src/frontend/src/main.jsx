import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { invoke, router } from '@forge/bridge';
import './style.css';

const starters = [
  'What is our release process?',
  'How do I create a Pull Request?',
  'Why did our team choose microservices?'
];

function App() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function ask(value = question) {
    const q = value.trim();
    if (!q || busy) return;
    setQuestion(q);
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const data = import.meta.env.DEV
        ? await fetch('/api/answer', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q })
          }).then(async (response) => {
            if (!response.ok) throw new Error('Demo server returned an error.');
            return response.json();
          })
        : await invoke('answer', { question: q });
      setResult(data);
    } catch (err) {
      setError(err?.message || 'Could not retrieve evidence.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="page">
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-top">
        <div className="hero-mark" aria-hidden="true"><span>n</span><i>✦</i></div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="spark" aria-hidden="true">✦</span> NEW EMPLOYEE COMPANION</div>
          <h1 id="page-title">NewHire <span>Navigator</span></h1>
          <p>Ask how your team works. Every answer starts with a source you can open.</p>
        </div>
      </div>
    </section>

    <section className="ask-panel" aria-label="Ask a question">
      <div className="panel-top"><div><span className="step">01</span><h2>What would you like to learn?</h2></div><span className="shortcut">↵ <small>to ask</small></span></div>
      <div className="composer">
        <textarea id="question" aria-label="Your question" value={question} onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }}
          placeholder="e.g. What is our release process?" rows="2" />
        <button className="ask-button" onClick={() => ask()} disabled={busy || !question.trim()}>{busy ? <><span className="spinner"/> Searching</> : <>Ask <span aria-hidden="true">→</span></>}</button>
      </div>
      <div className="suggestions">
        <div className="suggestion-label">TRY ASKING</div>
        <div className="starter-list" aria-label="Suggested questions">
          {starters.map((item, index) => <button key={item} className="starter" onClick={() => ask(item)}><span>0{index + 1}</span>{item}<b aria-hidden="true">↗</b></button>)}
        </div>
      </div>
    </section>

    {error && <p className="error" role="alert">{error}</p>}
    {busy && <div className="loading" role="status"><span className="spinner"/> Looking through your team’s knowledge…</div>}
    {result && <section className="result" aria-live="polite">
      <div className="answer-head"><div><span className="step">02</span><h2>Your answer</h2></div><span className="grounded"><i/> GROUNDED IN TEAM SOURCES</span></div>
      <p className="draft">{result.answerDraft}</p>
      {result.matches?.length > 0 && <div className="sources-wrap">
        <div className="source-heading"><h3>Sources</h3><span>{result.matches.length} {result.matches.length === 1 ? 'reference' : 'references'}</span></div>
        <ul className="sources">{result.matches.map((source, index) => <li key={`${source.url || source.title}-${index}`}>
          <div className="source-icon" aria-hidden="true">↗</div><div className="source-content"><span className="source-product">{source.product}</span>
          {source.url ? <a href={source.url} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); router.open(source.url); }}>{source.title}<span aria-hidden="true"> ↗</span></a> : <span className="source-title">{source.title}</span>}
          {source.excerpt && <p>{source.excerpt}</p>}</div>
        </li>)}</ul>
      </div>}
      {result.note && <p className="note">{result.note}</p>}
    </section>}
    <footer><span className="footer-dot"/> Answers are based on team knowledge you’re allowed to access. <span>Sources open in Jira.</span></footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
