import { useEffect, useState } from 'react';
import { activityDateKey } from '@content/modules/activityDate';

export function useActivityDate(timeZone = 'UTC', enabled = true) {
  const [now, setNow] = useState(() => new Date());
  const today = activityDateKey(now, timeZone);

  useEffect(() => {
    if (!enabled) return;
    const refresh = () => {
      const current = new Date();
      if (activityDateKey(current, timeZone) !== today) setNow(current);
    };
    refresh();
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [enabled, timeZone, today]);

  return today;
}
