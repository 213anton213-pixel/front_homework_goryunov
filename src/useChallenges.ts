import { useCallback, useEffect, useState } from 'react';
import { fetchChallenges, type Challenge, type Group } from './partner.ts';

type Result = {
  group: Group;
  attempt: number;
  status: 'ready' | 'error';
  challenges: Challenge[];
};

export function useChallenges(group: Group) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);

    async function load() {
      try {
        const challenges = await fetchChallenges(group, controller.signal);
        if (!controller.signal.aborted) {
          setResult({ group, attempt, status: 'ready', challenges });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ group, attempt, status: 'error', challenges: [] });
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [group, attempt]);

  useEffect(() => {
    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') retry();
    }
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () =>
      document.removeEventListener('visibilitychange', refreshWhenVisible);
  }, [retry]);

  if (result?.group === group && result.attempt === attempt) {
    return { status: result.status, challenges: result.challenges, retry };
  }
  return { status: 'loading' as const, challenges: [], retry };
}
