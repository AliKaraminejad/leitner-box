import { useEffect, useRef, useState } from 'react';

export function useCountdown(
  resetKey: number,
  durationMs: number,
  enabled: boolean,
  onExpire: () => void,
): number {
  const [remaining, setRemaining] = useState(durationMs);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!enabled) return;
    const deadline = Date.now() + durationMs;
    let expired = false;
    setRemaining(durationMs);

    const tick = () => {
      const left = deadline - Date.now();
      if (left > 0) {
        setRemaining(left);
        return;
      }
      setRemaining(0);
      if (expired) return;
      expired = true;
      window.clearInterval(intervalId);
      onExpireRef.current();
    };

    const intervalId = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [resetKey, durationMs, enabled]);

  return remaining;
}
