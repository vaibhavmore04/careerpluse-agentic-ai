import { useMemo } from 'react';
import { summarizeActivityDays, type ActivityEvent, type ActivityProgress } from '@content/modules/progressActions';
import { useActivityDate } from './useActivityDate';

export interface ActivityInputs {
  activityHistory: ActivityEvent[];
  activityDays?: ActivityProgress['activityDays'];
  activityBuckets?: ActivityProgress['activityBuckets'];
  timeZone?: string;
}

export interface ActivitySummary {
  today: string;
  days: ReturnType<typeof summarizeActivityDays>;
}

export function useActivitySummary({
  activityHistory, activityDays, activityBuckets, timeZone = 'UTC',
}: ActivityInputs, shared?: ActivitySummary): ActivitySummary {
  const today = useActivityDate(timeZone, !shared);
  const days = useMemo(() => shared?.days ?? summarizeActivityDays(activityHistory, activityDays, activityBuckets, timeZone),
    [shared, activityHistory, activityDays, activityBuckets, timeZone]);
  return shared ?? { today, days };
}
