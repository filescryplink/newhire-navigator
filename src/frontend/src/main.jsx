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

  return <main className="shell">
    <header>
      <div className="eyebrow">NEW EMPLOYEE COMPANION</div>
      <h1>NewHire Navigator</h1>
      <p>Ask how your team works. Every answer starts with a source you can open.</p>
    </header>
    <section className="card">
      <label htmlFor="question">What would you like to learn?</label>
      <div className="composer">
        <textarea id="question" value={question} onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }}
          placeholder="e.g. What is our release process?" rows="3" />
        <button onClick={() => ask()} disabled={busy || !question.trim()}>{busy ? 'Searching…' : 'Ask'}</button>
      </div>
      <div className="starters" aria-label="Suggested questions">
        {starters.map((item) => <button key={item} className="starter" onClick={() => ask(item)}>{item}</button>)}
      </div>
    </section>
    {error && <p className="error" role="alert">{error}</p>}
    {result && <section className="result" aria-live="polite">
      <div className="result-label">DRAFT ANSWER</div>
      <p className="draft">{result.answerDraft}</p>
      {result.matches?.length > 0 && <>
        <div className="result-label sources-label">SOURCES ({result.matches.length})</div>
        <ul className="sources">{result.matches.map((source, index) => <li key={`${source.url || source.title}-${index}`}>
          <span className="source-product">{source.product}</span>
          {source.url ? <a href={source.url} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); router.open(source.url); }}>{source.title}</a> : <span>{source.title}</span>}
          {source.excerpt && <p>{source.excerpt}</p>}
        </li>)}</ul>
      </>}
      {result.note && <p className="note">{result.note}</p>}
    </section>}
    <footer>Prototype only. Access follows the signed-in user’s product permissions; citations point to the source record.</footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
