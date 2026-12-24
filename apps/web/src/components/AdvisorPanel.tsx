import { useState } from 'react';
import type { AquaRouteClient } from '../api/client';

export function AdvisorPanel({ client, runId }: { client: AquaRouteClient; runId: string }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<Awaited<ReturnType<AquaRouteClient['askAdvisor']>> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError('');
    setAnswer(null);
    try {
      setAnswer(await client.askAdvisor(runId, question));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Advisor request failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="advisor" aria-labelledby="advisor-heading">
      <h2 id="advisor-heading">Ask AquaRoute</h2>
      {client.mode === 'fixture' ? (
        <p>Advisor unavailable in the hosted fixture demo.</p>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <p>Ask about completed run <code>{runId}</code>. Answers require human review.</p>
          <label htmlFor="advisor-question">Your question</label>
          <textarea id="advisor-question" value={question} onChange={(event) => setQuestion(event.target.value)} required maxLength={2000} />
          <button type="submit" disabled={loading}>{loading ? 'Asking…' : 'Ask about this run'}</button>
          {error && <p role="alert">{error}</p>}
          {answer && <div aria-live="polite"><p>Answer mode: {answer.mode === 'adk' ? 'Gemini (ADK)' : answer.mode}</p><p>{answer.answer}</p><p>Evidence: {answer.evidence.join(', ') || 'None provided'}</p></div>}
        </form>
      )}
    </aside>
  );
}
