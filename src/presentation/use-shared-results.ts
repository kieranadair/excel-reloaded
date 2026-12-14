import { useEffect, useRef, useState } from 'react';
import type { ArcadeSession } from '../game/session';
import { roundSubmission, type AcceptedResult } from '../shared/results-contract';
import { createResultsClient } from './shared-results';

export function useSharedResults(session: ArcadeSession) {
  const latest = useRef(session);
  latest.current = session;
  const [client] = useState(createResultsClient);
  const token = useRef<{ id: string; value: string } | null>(null);
  const submitted = useRef('');
  const [receipt, setReceipt] = useState<AcceptedResult | null>(null);
  const [status, setStatus] = useState<'local' | 'submitting' | 'accepted' | 'unavailable'>('local');
  useEffect(() => {
    token.current = null;
    setReceipt(null);
    setStatus('local');
    const id = session.roundId;
    if (!id || session.screen !== 'round' || session.round.phase !== 'countdown' || (session.round.options.durationMs ?? 90000) !== 90000) return;
    let cancelled = false;
    void client.start().then(value => {
      if (!cancelled && latest.current.roundId === id && latest.current.round.phase === 'countdown') token.current = { id, value };
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [session.roundId, client]);
  useEffect(() => {
    if (session.round.phase !== 'results' || submitted.current === session.roundId) return;
    submitted.current = session.roundId;
    const eligibility = token.current;
    if (!eligibility || eligibility.id !== session.roundId) return;
    const id = session.roundId;
    setStatus('submitting');
    void client.submit(eligibility.value, roundSubmission(session.round)).then(result => {
      if (latest.current.roundId !== id) return;
      setReceipt(result);
      setStatus('accepted');
    }).catch(() => { if (latest.current.roundId === id) setStatus('unavailable'); });
  }, [session.round.phase, session.roundId, client]);
  const pending = status === 'submitting' || (session.round.phase === 'results' && token.current?.id === session.roundId && submitted.current !== session.roundId);
  return { client, receipt, status, pending };
}
