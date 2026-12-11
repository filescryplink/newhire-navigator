import React, { useEffect, useRef, useState } from 'react';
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
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns]);

  async function ask(value = question) {
    const q = value.trim();
    if (!q || busy) return;
    const id = Date.now() + Math.random();
    setQuestion('');
    setBusy(true);
    setTurns((prev) => [...prev, { id, question: q, status: 'pending', result: null, error: '' }]);
    try {
      const data = import.meta.env.DEV
        ? await fetch('/api/answer', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q })
          }).then(async (response) => {
            if (!response.ok) throw new Error('Demo server returned an error.');
            return response.json();
          })
        : await invoke('answer', { question: q });
      setTurns((prev) => prev.map((turn) => turn.id === id ? { ...turn, status: 'done', result: data } : turn));
    } catch (err) {
      const message = err?.message || 'Could not retrieve evidence.';
      setTurns((prev) => prev.map((turn) => turn.id === id ? { ...turn, status: 'error', error: message } : turn));
    } finally {
      setBusy(false);
    }
  }

  function newChat() {
    setTurns([]);
    setQuestion('');
  }

  return <div className="chat">
    <header className="topbar">
      <div className="logo" aria-hidden="true">n</div>
      <h1>NewHire <span>Navigator</span></h1>
      <button className="newchat" type="button" onClick={newChat}>+ New chat</button>
    </header>

    <main className="thread" aria-live="polite">
      {turns.map((turn) => <React.Fragment key={turn.id}>
        <div className="msg-user"><p>{turn.question}</p></div>
        <div className="msg-ai">
          <div className="avatar" aria-hidden="true">n</div>
          <div className="body">
            {turn.status === 'pending' && <div className="loading" role="status"><span className="spinner" /> Looking through your team’s knowledge…</div>}
            {turn.status === 'error' && <p className="error" role="alert">{turn.error}</p>}
            {turn.status === 'done' && turn.result && <>
              <div className="who">NEWHIRE NAVIGATOR</div>
              <p className="answer">{turn.result.answerDraft}</p>
              <div className="grounded"><i /> GROUNDED IN TEAM SOURCES</div>
              {turn.result.matches?.length > 0 && <div className="sources">
                <h3>Sources <span>{turn.result.matches.length} {turn.result.matches.length === 1 ? 'reference' : 'references'}</span></h3>
                {turn.result.matches.map((source, index) => <div className="src" key={`${source.url || source.title}-${index}`}>
                  <div className="ic" aria-hidden="true">↗</div>
                  <div>
                    <div className="prod">{source.product}</div>
                    {source.url ? <a href={source.url} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); router.open(source.url); }}>{source.title}<span aria-hidden="true"> ↗</span></a> : <span className="source-title">{source.title}</span>}
                    {source.excerpt && <p>{source.excerpt}</p>}
                  </div>
                </div>)}
              </div>}
              {turn.result.note && <p className="note">{turn.result.note}</p>}
            </>}
          </div>
        </div>
      </React.Fragment>)}
      <div ref={endRef} />
    </main>

    <div className="composer-wrap">
      <div className="composer">
        <div className="chips">
          {starters.map((item) => <button key={item} type="button" className="chip" onClick={() => ask(item)} disabled={busy}>{item}</button>)}
        </div>
        <div className="input-row">
          <input aria-label="Your question" value={question} onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ask(); } }}
            placeholder="Ask how your team works…" />
          <button className="send" type="button" onClick={() => ask()} disabled={busy || !question.trim()} aria-label="Ask">↑</button>
        </div>
        <p className="fineprint">Answers are based on team knowledge you’re allowed to access. Sources open in Jira.</p>
      </div>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
